import {
  BASE,
  CORAL,
  CREAM,
  LINE,
  NAVY,
  NUMBER_AXIS,
  QUIET,
  TEXT,
  TOOLTIP,
} from '../../components/chartStyle'
import type { SeasonAnalytics, SeasonEntry } from '../../types/f1'

// Each function below turns the numbers of a season into the settings of one chart.

const NAME_AXIS = {
  type: 'category',
  inverse: true, // the first name at the top
  axisLabel: { color: CREAM },
  axisLine: { show: false },
  axisTick: { show: false },
}

// The thin edge in the page colour leaves a gap between two parts of a bar.
const BAR = {
  type: 'bar',
  barMaxWidth: 16,
  itemStyle: { borderColor: NAVY, borderWidth: 1 },
}

// "M. Schumacher", short enough for a phone. His brother is "R. Schumacher".
function shortName({ driver, constructor: team }: SeasonEntry) {
  return driver ? `${driver.forename[0]}. ${driver.surname}` : team.name
}

// One line for each of the best five. The champion stands out.
export function pointsChart({ races, entries }: SeasonAnalytics) {
  return {
    ...BASE,
    tooltip: { ...TOOLTIP, trigger: 'axis', order: 'valueDesc' },
    grid: { left: 0, right: 110, top: 16, bottom: 0 },
    xAxis: {
      type: 'category',
      data: races,
      boundaryGap: false,
      axisLabel: {
        color: QUIET,
        formatter: (_race: string, index: number) => String(index + 1),
      },
      axisLine: { lineStyle: { color: LINE } },
      axisTick: { show: false },
    },
    yAxis: NUMBER_AXIS,
    series: entries.slice(0, 5).map((entry, index) => ({
      type: 'line',
      name: shortName(entry),
      data: entry.points_by_round,
      color: index === 0 ? CORAL : QUIET,
      lineStyle: { width: 2 },
      symbol: 'circle',
      symbolSize: 8,
      showSymbol: races.length === 1,
      endLabel: { ...TEXT, show: true, formatter: '{a}' },
      labelLayout: { moveOverlap: 'shiftY' },
      emphasis: { focus: 'series' },
      z: index === 0 ? 3 : 2,
    })),
  }
}

// One bar for everyone with a podium: wins first, then second and third places.
export function podiumEntries(entries: SeasonEntry[]) {
  return entries
    .filter((entry) => entry.podiums > 0)
    .toSorted((a, b) => b.podiums - a.podiums)
}

export function podiumsChart(entries: SeasonEntry[]) {
  const shown = podiumEntries(entries)

  return {
    ...BASE,
    tooltip: { ...TOOLTIP, trigger: 'axis', axisPointer: { type: 'none' } },
    legend: { left: 0, top: 0, textStyle: TEXT, itemWidth: 12, itemHeight: 12 },
    grid: { left: 0, right: 32, top: 40, bottom: 0 },
    xAxis: { ...NUMBER_AXIS, minInterval: 1 },
    yAxis: { ...NAME_AXIS, data: shown.map(shortName) },
    series: [
      {
        ...BAR,
        stack: 'podiums',
        name: 'Wins',
        color: CORAL,
        data: shown.map((entry) => entry.wins),
      },
      {
        ...BAR,
        stack: 'podiums',
        name: 'Second and third places',
        color: QUIET,
        data: shown.map((entry) => entry.podiums - entry.wins),
        // The total, at the end of the whole bar.
        label: {
          ...TEXT,
          show: true,
          position: 'right',
          formatter: (bar: { dataIndex: number }) => String(shown[bar.dataIndex].podiums),
        },
      },
    ],
  }
}

// The best ten of the championship, with a start and a finish to compare.
export function placesGained(entries: SeasonEntry[]) {
  return entries
    .slice(0, 10)
    .filter((entry) => entry.average_start !== null && entry.average_finish !== null)
    .map((entry) => ({
      name: shortName(entry),
      gained: Number((entry.average_start! - entry.average_finish!).toFixed(1)),
    }))
    .toSorted((a, b) => b.gained - a.gained)
}

export function placesChart(entries: SeasonEntry[]) {
  const shown = placesGained(entries)

  return {
    ...BASE,
    tooltip: { ...TOOLTIP, trigger: 'axis', axisPointer: { type: 'none' } },
    grid: { left: 0, right: 48, top: 8, bottom: 0 },
    xAxis: NUMBER_AXIS,
    yAxis: { ...NAME_AXIS, data: shown.map((row) => row.name) },
    series: [
      {
        ...BAR,
        name: 'Places gained',
        data: shown.map((row) => ({
          value: row.gained,
          itemStyle: { color: row.gained > 0 ? CORAL : QUIET },
          label: {
            ...TEXT,
            show: true,
            position: 'right', // on the left it would cover the names
            formatter: (row.gained > 0 ? '+' : '') + row.gained.toFixed(1),
          },
        })),
      },
    ],
  }
}
