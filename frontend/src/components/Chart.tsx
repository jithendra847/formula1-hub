import ReactECharts from 'echarts-for-react/lib/core'
import { BarChart, LineChart } from 'echarts/charts'
import {
  AriaComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from 'echarts/components'
import * as echarts from 'echarts/core'
import type { EChartsCoreOption } from 'echarts/core'
import { LabelLayout } from 'echarts/features'
import { SVGRenderer } from 'echarts/renderers'

// Only the parts of ECharts that F1 Hub uses.
echarts.use([
  AriaComponent,
  BarChart,
  GridComponent,
  LabelLayout,
  LegendComponent,
  LineChart,
  SVGRenderer,
  TooltipComponent,
])

type ChartProps = {
  option: EChartsCoreOption
  height: number
}

function Chart({ option, height }: ChartProps) {
  return (
    <ReactECharts
      echarts={echarts}
      option={option}
      notMerge // a new season replaces all lines of the old one
      opts={{ renderer: 'svg' }}
      style={{ height }}
    />
  )
}

export default Chart
