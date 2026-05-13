<template>
  <div class="card-container">
    <div class="card-header">
      <span class="title">{{ props.title }}</span>
      <slot name="operate"></slot>
    </div>
    <div class="card-main">
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: ''
  }
})

onMounted(() => { })
</script>

<style lang='scss' scoped>
.card-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  .card-header {
    width: 100%;
    height: 28px;
    background: url('@/assets/images/data-monitor/card-title-bg.png') no-repeat;
    background-size: 100% 100%;
    color: #fff;
    font-family: PangMenZhengDao;
    box-sizing: border-box;
    padding: 0 20px;
    line-height: 28px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .card-main {
    width: 100%;
    height: calc(100% - 30px);
  }
}
</style>