<template>
  <div>
    <div id="info">🐠 3D 鱼缸 - 使用鼠标拖拽旋转视角，滚轮缩放</div>
    <div ref="containerRef" id="container"></div>
    <div id="controls">
      <button class="btn" @click="addFish">➕ 添加小鱼</button>
      <button class="btn" @click="addCrab">🦀 添加螃蟹</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { config } from '../three/config.js'
import { LightSystem } from '../three/lights.js'
import { TankSystem } from '../three/tank.js'
import { DecorationSystem } from '../three/decorations.js'
import { FishSystem } from '../three/fish.js'
import { CrabSystem } from '../three/crab.js'
import { BubbleSystem } from '../three/bubbles.js'

const containerRef = ref(null)
const API_BASE = import.meta.env.VITE_API_BASE || ''

let scene = null
let camera = null
let renderer = null
let controls = null
let animationId = null
let isInitialized = false

const fetchState = async () => {
  try {
    const response = await fetch(`${API_BASE}/api/state`)
    const data = await response.json()
    return data
  } catch (error) {
    console.error('[FishTank] 获取状态失败:', error)
    return { fishCount: config.FISH.initialCount, crabCount: config.CRAB.initialCount }
  }
}

const init = async () => {
  if (!containerRef.value) return false

  scene = new THREE.Scene()
  scene.background = new THREE.Color(config.SCENE.backgroundColor)
  scene.fog = new THREE.FogExp2(config.SCENE.backgroundColor, config.SCENE.fogDensity)

  camera = new THREE.PerspectiveCamera(
    config.CAMERA.fov,
    window.innerWidth / window.innerHeight,
    config.CAMERA.near,
    config.CAMERA.far
  )
  camera.position.set(
    config.CAMERA.position.x,
    config.CAMERA.position.y,
    config.CAMERA.position.z
  )

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  containerRef.value.appendChild(renderer.domElement)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05
  controls.minDistance = config.CAMERA.minDistance
  controls.maxDistance = config.CAMERA.maxDistance

  LightSystem.init(scene)
  TankSystem.createTank(scene, config.TANK)
  TankSystem.createWater(scene, config.TANK, config.WATER_COLORS[0])
  DecorationSystem.createAll(scene)

  const state = await fetchState()
  console.log('[FishTank] 从数据库加载状态:', state)

  for (let i = 0; i < state.fishCount; i++) {
    FishSystem.createFish(scene, config.TANK, config.FISH)
  }

  for (let i = 0; i < state.crabCount; i++) {
    CrabSystem.createCrab(scene, config.TANK, config.CRAB)
  }

  window.addEventListener('resize', onWindowResize)
  isInitialized = true
  console.log('[FishTank] 初始化完成')
  return true
}

const animate = () => {
  if (!isInitialized) return

  animationId = requestAnimationFrame(animate)

  try {
    const time = performance.now() * 0.001

    controls.update()
    FishSystem.update(time, config.TANK)
    CrabSystem.update(time, config.TANK)
    BubbleSystem.update(scene, config.TANK, config.BUBBLES.spawnRate)
    TankSystem.updateWaterSurface(scene, time)

    renderer.render(scene, camera)
  } catch (error) {
    console.error('[FishTank] 动画循环错误:', error)
  }
}

const onWindowResize = () => {
  if (!isInitialized) return

  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
}

const addFish = async () => {
  if (!isInitialized) return

  try {
    const response = await fetch(`${API_BASE}/api/fish`, { method: 'POST' })
    const data = await response.json()

    if (response.ok) {
      const fish = FishSystem.createFish(scene, config.TANK, config.FISH)
      if (fish) {
        console.log('[FishTank] 添加小鱼成功，当前数量:', FishSystem.getCount())
      }
    } else {
      console.warn('[FishTank] 添加失败:', data.error)
    }
  } catch (error) {
    console.error('[FishTank] 添加小鱼请求失败:', error)
  }
}

const addCrab = async () => {
  if (!isInitialized) return

  try {
    const response = await fetch(`${API_BASE}/api/crab`, { method: 'POST' })
    const data = await response.json()

    if (response.ok) {
      const crab = CrabSystem.createCrab(scene, config.TANK, config.CRAB)
      if (crab) {
        console.log('[FishTank] 添加螃蟹成功，当前数量:', CrabSystem.getCount())
      }
    } else {
      console.warn('[FishTank] 添加失败:', data.error)
    }
  } catch (error) {
    console.error('[FishTank] 添加螃蟹请求失败:', error)
  }
}

onMounted(async () => {
  if (await init()) {
    animate()
  }
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('resize', onWindowResize)
  if (renderer) {
    renderer.dispose()
  }
})
</script>

<style scoped>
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

#container {
  width: 100vw;
  height: 100vh;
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
