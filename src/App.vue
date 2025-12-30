<template>
  <div id="app">
    <HeaderBar />
    <router-view />
  </div>
</template>

<script>
import HeaderBar from './components/HeaderBar.vue'
export default {
  name: 'App',
  components: { HeaderBar }
}
</script>

<style scoped>
#app{min-height:100vh;background:var(--bg);color:var(--common)}
</style>
