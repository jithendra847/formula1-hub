import {
  BASE,
  CORAL,
  CREAM,
  LINE,
  NUMBER_AXIS,
  QUIET,
  TEXT,
  TOOLTIP,
} from './chartStyle'

export type YearLine = {
  name: string
  // One number for each year. Null leaves a gap in the line.
  data: (number | null)[]
}

// One or two lines over the years. `yAxis` changes the axis with the numbers.
export function yearChart(years: number[], lines: YearLine[], yAxis = {}) {
  return {
    ...BASE,
    tooltip: { ...TOOLTIP, trigger: 'axis' },
    legend: { left: 0, top: 0, textStyle: TEXT },
    grid: { left: 0, right: 8, top: 48, bottom: 0 },
    xAxis: {
      type: 'category',
      data: years,
      axisLabel: { color: QUIET },
      axisLine: { onZero: false, lineStyle: { color: LINE } },
      axisTick: { show: false },
    },
    yAxis: { ...NUMBER_AXIS, minInterval: 1, ...yAxis },
    series: lines.map((line, index) => ({
      type: 'line',
      name: line.name,
      data: line.data,
      color: index === 0 ? CORAL : CREAM,
      lineStyle: { width: 2 },
      symbol: 'circle',
      symbolSize: 6,
      showAllSymbol: true, // a single season has no line, only a dot
    })),
  }
}
