// The look that all charts share.
// The colours are the same as in index.css, which ECharts cannot read.
export const NAVY = '#14213D'
export const CREAM = '#F4EDE0'
export const CORAL = '#FF6B5B'
export const QUIET = '#8E9099'
export const LINE = '#33405A'

export const TEXT = { color: CREAM, fontFamily: 'Instrument Sans, sans-serif', fontSize: 14 }

// Settings that all charts share.
export const BASE = {
  animation: false,
  aria: { enabled: true }, // describes the chart to screen readers
  textStyle: TEXT,
}
export const TOOLTIP = {
  backgroundColor: NAVY,
  borderColor: QUIET,
  textStyle: TEXT,
  confine: true, // never runs off the side of a phone
}
export const NUMBER_AXIS = {
  type: 'value',
  axisLabel: { color: QUIET },
  splitLine: { lineStyle: { color: LINE } },
}
