export const baseColor = [
  '#48E5E5',
  '#003E52',
  '#48B7E6',
  '#003E52',
  '#659EC6',
  '#A2A2A2',
  '#ff9966',
  '#ffdd99',
  '#A82FE1',
  '#54ECE8',
  '#90101E',
  '#18B2FF',
  '#800080',
  '#FFFF00',
  '#00FF00',
  '#000080',
  '#808000',
  '#ff9966',
  '#ffdd99',
  '#A82FE1',
  '#54ECE8',
  '#90101E',
  '#2094FF',
  '#FF3B30',
  '#FFB753',
  '#34C759',
  '#659EC6',
  '#A2A2A2',
  '#ff9966',
  '#ffdd99',
  '#A82FE1',
  '#54ECE8',
  '#90101E'
]

export const baseBarTooltip = {
  trigger: 'axis',
  axisPointer: { type: 'shadow' },
  extraCssText: 'z-index: 2',
  confine: true
}

export const baseLineTooltip = {
  trigger: 'axis',
  axisPointer: { type: 'line' },
  extraCssText: 'z-index: 2',
  confine: true
}

export const basePieTooltip = {
  trigger: 'item',
  extraCssText: 'z-index: 2',
  confine: true,
  formatter: '{b}: {d}%'
}

export const baseDataZoom = [
  {
    show: true,
    type: 'slider',
    height: 12,
    xAxisIndex: [0],
    bottom: 6,
    start: 0,
    end: 20,
    handleIcon: 'path://M306.1,413c0,2.2-1.8,4-4,4h-59.8c-2.2,0-4-1.8-4-4V200.8c0-2.2,1.8-4,4-4h59.8c2.2,0,4,1.8,4,4V413z',
    handleSize: '100%',
    handleStyle: {
      color: '#d3dee5'
    },
    textStyle: {
      color: '#fff'
    },
    borderColor: '#90979c',
    showDetail: false
  },
  {
    type: 'inside',
    show: true,
    height: 16,
    start: 0,
    end: 20
  }
]

export const baseGrid = {
  left: '18%',
  right: '12%',
  bottom: '35%',
  top: '15%'
}

export const baseYAxis = [
  {
    type: 'value',
    name: '',
    show: true,
    position: 'left',
    splitNumber: 4,
    nameTextStyle: {
      color: '#333',
      padding: [0, 0, 0, -25],
      align: 'left'
    },
    axisLine: { show: true, onZero: false, lineStyle: { color: '#E9E9E9' } },
    axisLabel: { show: true, textStyle: { color: '#707070' } },
    axisTick: { show: false, alignWithLabel: true },
    splitLine: { show: true, lineStyle: { type: 'dashed' } }
  }
]

export const baseXAxis = {
  type: 'category',
  name: '',
  boundaryGap: true,
  nameLocation: 'end',
  nameTextStyle: {
    color: '#333',
    verticalAlign: 'top',
    lineHeight: 12,
    padding: [6, 0, 0, 4],
    rich: {
      a: {
        lineHeight: 12
      },
      b: {
        lineHeight: 12
      },
      c: {
        lineHeight: 12
      },
      d: {
        lineHeight: 12
      }
    }
  },
  axisLabel: {
    show: true,
    rotate: 50,
    color: '#707070',
    textStyle: { color: '#707070' }
    // formatter: function (value) {
    //   return formatterAxisLabel(value)
    // }
  },
  axisLine: {
    show: true,
    onZero: false,
    lineStyle: {
      color: '#E9E9E9'
    }
  },
  axisTick: {
    show: true,
    alignWithLabel: true,
    lineStyle: {
      color: '#E9E9E9',
      width: 1
    }
  }
}

export const baseBarSeriesItem = {
  name: '',
  type: 'bar',
  barWidth: '20%',
  yAxisIndex: 0,
  label: { show: false },
  tooltip: { show: true }
}

export const baseLineSeriesItem = {
  name: '',
  type: 'line',
  yAxisIndex: 0,
  label: { show: false },
  tooltip: { show: true }
}

export const basePieSeriesItem = {}