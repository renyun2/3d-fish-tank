<template>
  <div class="fishtank-app">
    <div ref="container" class="fishtank-container"></div>
    <div id="info">🐠 3D 鱼缸 - 使用鼠标拖拽旋转视角，滚轮缩放</div>
    <div id="controls">
      <button class="btn" @click="addFish">➕ 添加小鱼 ({{ fishCount }})</button>
      <button class="btn" @click="addCrab">🦀 添加螃蟹 ({{ crabCount }})</button>
      <button class="btn" @click="toggleBubbles">{{ bubblesEnabled ? '关闭气泡' : '开启气泡' }}</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import FishTankConfig from './config.js'
import LightSystem from './lights.js'
import TankSystem from './tank.js'
import DecorationSystem from './decorations.js'
import FishSystem from './fish.js'
import CrabSystem from './crab.js'
import BubbleSystem from './bubbles.js'

const container = ref(null)
let scene, camera, renderer, controls, animationId
let isInitialized = false

const fishCount = ref(FishSystem.getCount())
const crabCount = ref(CrabSystem.getCount())
const bubblesEnabled = ref(BubbleSystem.isEnabled())

function updateCounts() {
  fishCount.value = FishSystem.getCount()
  crabCount.value = CrabSystem.getCount()
  bubblesEnabled.value = BubbleSystem.isEnabled()
}

function init() {
  try {
    scene = new THREE.Scene()
    scene.background = new THREE.Color(FishTankConfig.SCENE.backgroundColor)
    scene.fog = new THREE.FogExp2(FishTankConfig.SCENE.backgroundColor, FishTankConfig.SCENE.fogDensity)

    camera = new THREE.PerspectiveCamera(
      FishTankConfig.CAMERA.fov,
      window.innerWidth / window.innerHeight,
      FishTankConfig.CAMERA.near,
      FishTankConfig.CAMERA.far
    )
    camera.position.set(
      FishTankConfig.CAMERA.position.x,
      FishTankConfig.CAMERA.position.y,
      FishTankConfig.CAMERA.position.z
    )

    renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    container.value.appendChild(renderer.domElement)

    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.minDistance = FishTankConfig.CAMERA.minDistance
    controls.maxDistance = FishTankConfig.CAMERA.maxDistance

    LightSystem.init(scene)
    TankSystem.createTank(scene, FishTankConfig.TANK)
    TankSystem.createWater(scene, FishTankConfig.TANK, FishTankConfig.WATER_COLORS[0])
    DecorationSystem.createAll(scene)

    for (let i = 0; i < FishTankConfig.FISH.initialCount; i++) {
      FishSystem.createFish(scene, FishTankConfig.TANK, FishTankConfig.FISH)
    }

    for (let i = 0; i < FishTankConfig.CRAB.initialCount; i++) {
      CrabSystem.createCrab(scene, FishTankConfig.TANK, FishTankConfig.CRAB)
    }

    window.addEventListener('resize', onWindowResize)
    isInitialized = true
    updateCounts()
    console.log('[FishTank] 初始化完成')
  } catch (error) {
    console.error('初始化失败:', error)
    showError('初始化失败: ' + error.message)
  }
}

function animate() {
  if (!isInitialized) return

  animationId = requestAnimationFrame(animate)

  try {
    const time = performance.now() * 0.001

    controls.update()
    FishSystem.update(time, FishTankConfig.TANK)
    CrabSystem.update(time, FishTankConfig.TANK)
    BubbleSystem.update(scene, FishTankConfig.TANK, FishTankConfig.BUBBLES.spawnRate)
    TankSystem.updateWaterSurface(scene, time)

    renderer.render(scene, camera)
  } catch (error) {
    console.error('[FishTank] 动画循环错误:', error)
  }
}

function onWindowResize() {
  if (!isInitialized) return

  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
}

function addFish() {
  if (!isInitialized) {
    console.warn('[FishTank] 场景未初始化')
    return
  }
  const fish = FishSystem.createFish(scene, FishTankConfig.TANK, FishTankConfig.FISH)
  if (fish) {
    updateCounts()
    console.log('[FishTank] 添加小鱼成功，当前数量: ' + FishSystem.getCount())
  }
}

function addCrab() {
  if (!isInitialized) {
    console.warn('[FishTank] 场景未初始化')
    return
  }
  const crab = CrabSystem.createCrab(scene, FishTankConfig.TANK, FishTankConfig.CRAB)
  if (crab) {
    updateCounts()
    console.log('[FishTank] 添加螃蟹成功，当前数量: ' + CrabSystem.getCount())
  }
}

function toggleBubbles() {
  if (!isInitialized) return
  BubbleSystem.setEnabled(!BubbleSystem.isEnabled(), scene)
  updateCounts()
  console.log('[FishTank] 气泡: ' + (BubbleSystem.isEnabled() ? '开启' : '关闭'))
}

function showError(message) {
  if (container.value) {
    container.value.innerHTML = '<div style="color: #ff6b6b; padding: 20px; text-align: center; font-family: Arial;">' +
      '<h2>⚠️ 加载失败</h2><p>' + message + '</p>' +
      '<p style="font-size: 14px; color: #888;">请刷新页面重试，或检查浏览器控制台获取详细信息</p></div>'
  }
}

onMounted(() => {
  init()
  animate()
})

onUnmounted(() => {
  window.removeEventListener('resize', onWindowResize)
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (renderer) {
    renderer.dispose()
  }
})
</script>

<style scoped>
.fishtank-app {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.fishtank-container {
  width: 100%;
  height: 100%;
}

#info {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  color: #fff;
  font-family: 'Arial', sans-serif;
  font-size: 18px;
  text-align: center;
  text-shadow: 0 2px 4px rgba(0,0,0,0.5);
  z-index: 100;
  pointer-events: none;
}

#controls {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 15px;
  z-index: 100;
}

.btn {
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 25px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-2px);
}
</style>
