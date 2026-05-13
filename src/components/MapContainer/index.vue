<template>
  <div id="container"></div>
</template>

<script setup>
import { onMounted, onUnmounted } from "vue";
import AMapLoader from "@amap/amap-jsapi-loader";

const emit = defineEmits(['mapInit', 'handleMapClick', 'handlePointToAddress'])
const props = defineProps({
  // 地图主题-传参参考高德默认地图主题名称
  theme: {
    type: String,
    default: 'fresh'
  },
  // 初始缩放等级
  zoom: {
    type: Number,
    default: 5
  },
  // 是否点击地图进行撒点
  isClickAddMarker: {
    type: Boolean,
    default: false
  },
  // 是否根据点击位置所在行政区域进行跳转
  isMoveByArea: {
    type: Boolean,
    default: false
  }
})

let map = null;
let AmapObj = null
let marker = null

// 地图撒点
const addMarker = (lnglat) => {
  //创建一个 Marker 实例：
  marker = new AmapObj.Marker({
    position: lnglat, //经纬度对象，也可以是经纬度构成的一维数组[116.39, 39.9]
    // title: "北京",
  });
  //将创建的点标记添加到已有的地图实例：
  map.add(marker);
}

// 设置缩放等级并以传入经纬度作为地图中心点
const setZoomAndMove = (lnglat, zoom = 13) => {
  map.setZoomAndCenter(zoom, lnglat, false, 1000)
}

// 设置撒点并下钻
const handleSetMarkerAndZoom = (lnglat) => {
  addMarker(lnglat)
  setZoomAndMove(lnglat)
}

let distProvince = null
const initPro = (code, dep) => {
  dep = typeof dep == 'undefined' ? 2 : dep;
  // adCode = code;
  // depth = dep;

  // distProvince && distProvince.setMap(null);

  distProvince = new AmapObj.DistrictLayer.Province({
    zIndex: 12,
    adcode: [code],
    depth: dep,
    zooms: [11, 11],
    SOC: "CHN",
    styles: {
      'fill': function (properties) {
        // properties为可用于做样式映射的字段，包含
        // NAME_CHN:中文名称
        // adcode_pro
        // adcode_cit
        // adcode
        var adcode = properties.adcode;
        return '#ffffffe7';
      },
      'stroke-width': 5,
      'province-stroke': 'cornflowerblue',
      'city-stroke': 'white', // 中国地级市边界
      'county-stroke': 'rgba(255,255,255,0.5)' // 中国区县边界
    }
  });

  map.add(distProvince)
}

const handleMapClick = e => {
  console.log(e)
  emit('handleMapClick', e)
  if (marker) {
    marker.setMap(null);
    marker = null;
  }
  const { lnglat } = e
  if (props.isClickAddMarker) {
    handleSetMarkerAndZoom(lnglat)

    // 经纬度逆编码转街道地址描述
    const geocoder = new AmapObj.Geocoder({
      radius: 1000, //以已知坐标为中心点，radius为半径，返回范围内兴趣点和道路信息
      extensions: "all" //返回地址描述以及附近兴趣点和道路信息，默认“base”
    });
    geocoder.getAddress(lnglat, (status, result) => {
      if (status === "complete" && result.info === "OK") {
        // result为对应的地理位置详细信息
        console.log(result);
        emit('handlePointToAddress', result.regeocode.formattedAddress)
      }
    });
  }
  // 是否根据点击位置所在行政区进行移动
  if (props.isMoveByArea) {
    // 经纬度逆编码转街道地址描述
    const geocoder = new AmapObj.Geocoder({
      radius: 1000, //以已知坐标为中心点，radius为半径，返回范围内兴趣点和道路信息
      extensions: "all" //返回地址描述以及附近兴趣点和道路信息，默认“base”
    });
    geocoder.getAddress(lnglat, (status, result) => {
      if (status === "complete" && result.info === "OK") {
        // result为对应的地理位置详细信息
        console.log(result);
        const { province, adcode } = result.regeocode.addressComponent
        map.setCity(province)
        // initPro(adcode, 2)
      }
    });
  }
}

// 添加多个点标记
const addSomeMarkers = (dataArr) => {
  if (dataArr && dataArr.length > 0) {
    const markers = dataArr.map(v => {
      const mark = new AmapObj.Marker({
        position: [v.longitude, v.latitude],
        title: v.facilityName,
        markData: v,
        offset: [-15, -15],
        icon: new AmapObj.Icon({
          image: v.productLogo,
          size: [30, 30],
          imageSize: new AmapObj.Size(30, 30)
        })
      })
      mark.on('click', handleMarkerClick)
      return mark
    })
    //将创建的点标记添加到已有的地图实例：
    map.add(markers);
  }
}

let infoWindow = null
const handleMarkerClick = e => {
  console.log(e)
  //构建信息窗体中显示的内容
  var info = [];
  info.push("<div class='input-card content-window-card'> ");
  info.push(`<p class='input-item'>产品名称 : ${e.target._opts.markData.productName}</p>`);
  info.push(`<p class='input-item'>设备名称 : ${e.target._opts.markData.facilityName}</p>`);
  info.push(`<p class='input-item'>出厂编号 : ${e.target._opts.markData.factoryNumber}</p>`);
  info.push(`<p class='input-item'>运行状态 : ${e.target._opts.markData.runningStatus == '0' ? '正常' : e.target._opts.markData.runningStatus == '1' ? '异常' : '-'}</p></div></div>`);

  infoWindow = new AmapObj.InfoWindow({
    content: info.join(""),  //使用默认信息窗体框样式，显示信息内容
    offset: new AmapObj.Pixel(0, -20)
  });
  infoWindow.open(map, e.target._position);
  setZoomAndMove(e.target._position)
}

onMounted(() => {
  window._AMapSecurityConfig = {
    securityJsCode: "749ea4071ea88cec258e83bfbc3208b7",
  };
  AMapLoader.load({
    key: "c5983dd5de07c6fffdebe98ff06cd1a3", // 申请好的Web端开发者Key，首次调用 load 时必填
    version: "2.0", // 指定要加载的 JSAPI 的版本，缺省时默认为 1.4.15
    plugins: ['AMap.ToolBar',
      'AMap.Scale',
      'AMap.Geolocation',
      'AMap.AutoComplete',
      'AMap.PlaceSearch',
      'AMap.Geocoder',
      'AMap.InfoWindow',
      'AMap.Pixel',], //需要使用的的插件列表，如比例尺'AMap.Scale'，支持添加多个如：['...','...']
  })
    .then((AMap) => {
      AmapObj = AMap
      map = new AMap.Map("container", {
        // 设置地图容器id
        viewMode: "2D", // 是否为3D地图模式
        zoom: props.zoom, // 初始化地图级别
        center: [117.119802, 36.650886], // 初始化地图中心点位置
        mapStyle: `amap://styles/${props.theme}`
      });
      // map.addControl(new AMap.Scale())
      map.on('click', handleMapClick)
      emit('mapInit')
    })
    .catch((e) => {
      console.log(e);
    });
});

onUnmounted(() => {
  map?.destroy();
});

defineExpose({
  handleSetMarkerAndZoom,
  addSomeMarkers
})
</script>

<style scoped>
#container {
  width: 100%;
  height: 100%;
  padding: 0;
  margin: 0;
}

:deep(.amap-info-content) {
  background: rgba(0, 0, 0, .5) !important;
  border: 1px solid #5FE3FF !important;
  border-radius: 5px;
}

:deep(.bottom-center .amap-info-sharp) {
  border-top: 8px solid rgba(0, 0, 0, .5) !important;
}
</style>
<style>
.custom-input-card {
  /* width: 100px; */
}

.content-window-card {
  position: relative;
  width: 150px;
  /* padding: 10px; */
  box-shadow: none;
  bottom: 0;
  left: 0;
  color: #5FE3FF;
  font-size: 12px;
  line-height: 14px;
}

.content-window-card p {
  /* height: 2rem; */
}
</style>
