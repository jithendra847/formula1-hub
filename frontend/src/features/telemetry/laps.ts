import {
  BASE,
  CORAL,
  CREAM,
  LINE,
  NUMBER_AXIS,
  QUIET,
  TEXT,
  TOOLTIP,
} from '../../components/chartStyle'
import type { Lap, SessionDriver } from '../../types/openf1'
import { driverName, formatTime } from '../../utils/format'

// A lap that is more than 10% slower is a pit stop, a safety car or a slow lap.
const SLOWEST_SHOWN = 1.1

// The fastest lap of each driver, fastest driver first.
export function fastestLaps(laps: Lap[]) {
  const fastest = new Map<number, Lap>()
  for (const lap of laps) {
    const best = fastest.get(lap.driver_number)
    if (lap.lap_duration && (!best || lap.lap_duration < best.lap_duration!)) {
      fastest.set(lap.driver_number, lap)
    }
  }
  return [...fastest.values()].toSorted((a, b) => a.lap_duration! - b.lap_duration!)
}

// Two lines with the time of every lap. A slow lap leaves a gap in the line.
export function lapsChart(laps: Lap[], first: SessionDriver, second: SessionDriver) {
  const shown = laps.filter(
    (lap) =>
      lap.driver_number === first.driver_number ||
      lap.driver_number === second.driver_number,
  )
  const fastest = fastestLaps(shown)[0]?.lap_duration ?? 0
  const lastLap = Math.max(0, ...shown.map((lap) => lap.lap_number))

  function line(driver: SessionDriver, color: string) {
    const times: (number | null)[] = Array(lastLap).fill(null)
    for (const lap of shown) {
      const isFast = lap.lap_duration && lap.lap_duration <= fastest * SLOWEST_SHOWN
      if (lap.driver_number === driver.driver_number && isFast) {
        times[lap.lap_number - 1] = lap.lap_duration
      }
    }
    return {
      type: 'line',
      name: driverName(driver),
      data: times,
      color,
      lineStyle: { width: 2 },
      symbol: 'circle',
      symbolSize: 6,
      showAllSymbol: true, // a single fast lap has no line, only a dot
    }
  }

  return {
    ...BASE,
    tooltip: {
      ...TOOLTIP,
      trigger: 'axis',
      valueFormatter: (time: number | null) => (time ? formatTime(time) : '–'),
    },
    legend: { left: 0, top: 0, textStyle: TEXT },
    grid: { left: 0, right: 8, top: 48, bottom: 0 },
    xAxis: {
      type: 'category',
      data: Array.from({ length: lastLap }, (_, index) => `Lap ${index + 1}`),
      axisLabel: {
        color: QUIET,
        formatter: (_lap: string, index: number) => String(index + 1),
      },
      axisLine: { lineStyle: { color: LINE } },
      axisTick: { show: false },
    },
    yAxis: {
      ...NUMBER_AXIS,
      scale: true, // starts near the fastest lap, not at zero
      minInterval: 1,
      // "1:28" is enough for the axis.
      axisLabel: { color: QUIET, formatter: (time: number) => formatTime(time).slice(0, -4) },
    },
    series: [line(first, CORAL), line(second, CREAM)],
  }
}
