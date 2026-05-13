import { baseColor, baseBarTooltip, baseLineTooltip, baseDataZoom, baseGrid, baseXAxis, baseYAxis, basePieTooltip, baseLineSeriesItem } from './baseSet'

export const baseBarDataZoomOption = {
  legend: {
    show: false
  },
  color: baseColor,
  tooltip: baseBarTooltip,
  dataZoom: baseDataZoom,
  grid: baseGrid,
  dataset: {
    // 提供一份数据。
    source: [
      // 例：
      // ['北京', 100],
      // ['上海', 90],
      // ...
    ]
  },
  // 声明一个 X 轴，类目轴（category）。默认情况下，类目轴对应到 dataset 第一列。
  xAxis: baseXAxis,
  // 声明一个 Y 轴，数值轴。
  yAxis: baseYAxis,
  // 声明多个 bar 系列，默认情况下，每个系列会自动对应到 dataset 的每一列。
  series: []
}

export const baseLineDataZoomOption = {
  legend: {
    show: false
  },
  color: baseColor,
  tooltip: baseLineTooltip,
  dataZoom: baseDataZoom,
  grid: baseGrid,
  dataset: {
    // 提供一份数据。
    source: [
      // 例：
      // ['北京', 100],
      // ['上海', 90],
      // ...
    ]
  },
  // 声明一个 X 轴，类目轴（category）。默认情况下，类目轴对应到 dataset 第一列。
  xAxis: baseXAxis,
  // 声明一个 Y 轴，数值轴。
  yAxis: baseYAxis,
  // 声明多个 line 系列，默认情况下，每个系列会自动对应到 dataset 的每一列。
  series: [
    baseLineSeriesItem
  ]
}

export const basePieOption = {
  title: {
    show: false,
    text: '总考生数',
    left: 'center',
    top: '53%'
  },
  color: baseColor,
  tooltip: basePieTooltip,
  dataset: {
    // 提供一份数据。
    source: [
      // 例：
      // ['北京', 100],
      // ['上海', 90],
      // ...
    ]
  },
  series: [
    {
      // "name": "",
      "type": "pie",
      "radius": ["50%", " 75%"],
      "center": ["50%", "50%"],
      "label": {
        isShow: true,
        show: true,
        position: 'center',
        formatter: () => {
          return ``
        },
        rich: {
          name: {
            fontSize: 12,
            fontWeight: 'bold',
            lineHeight: 14,
            color: '#fff'
          },
          value: {
            fontSize: 16,
            padding: [5, 0, 0, 0],
            color: '#fff'
          }
        }
      },
      // "data": [],
      "itemStyle": {}
    }
  ],
  legend: [
    {
      "show": true,
      // "type": "scroll",
      "selectedMode": false,
      "icon": "roundRect",
      "orient": "horizontal",
      "bottom": "10%",
      "left": "center",
      "formatter": "{name}",
      "itemGap": 10,
      "itemWidth": 10,
      "itemHeight": 10,
      "width": "auto",
      "textStyle": {
        "rich": {},
        "color": "#fff",
      }
    }
  ]
}

export const baseBarAndLineDataZoomOption = {
  legend: {
    show: true,
    type: 'scroll',
    selectedMode: false,
    orient: 'horizontal',
  },
  color: baseColor,
  tooltip: baseBarTooltip,
  dataZoom: baseDataZoom,
  grid: baseGrid,
  dataset: {
    // 提供一份数据。
    source: [
      // 例：
      // ['北京', 100],
      // ['上海', 90],
      // ...
    ]
  },
  // 声明一个 X 轴，类目轴（category）。默认情况下，类目轴对应到 dataset 第一列。
  xAxis: baseXAxis,
  // 声明一个 Y 轴，数值轴。
  yAxis: baseYAxis,
  // 声明多个系列，默认情况下，每个系列会自动对应到 dataset 的每一列。
  series: []
}