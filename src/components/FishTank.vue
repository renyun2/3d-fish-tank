<template>
  <div class="fishtank-container">
    <div class="info">
      🐠 3D 鱼缸 - 使用鼠标拖拽旋转视角，滚轮缩放
    </div>
    <div ref="containerRef" class="canvas-container"></div>
    <div class="controls">
      <button class="btn" @click="handleAddFish">➕ 添加小鱼</button>
      <button class="btn" @click="handleAddCrab">🦀 添加螃蟹</button>
      <button class="btn" @click="handleToggleBubbles">
        {{ bubblesEnabled ? '🫧 关闭气泡' : '🫧 开启气泡' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

import { useConfig } from '@/composables/useConfig'
import { useLights } from '@/composables/useLights'
import { useTank } from '@/composables/useTank'
import { useDecorations } from '@/composables/useDecorations'
import { useFish } from '@/composables/useFish'
import { useCrab } from '@/composables/useCrab'
import { useBubbles } from '@/composables/useBubbles'

// ============ Refs ============
const containerRef = ref(null)
const bubblesEnabled = ref(true)

// ============ Three.js 变量 ============
let scene, camera, renderer, controls
let animationId = null
let isInitialized = false

// ============ Composables ============
const { config } = useConfig()
const { initLights } = useLights()
const { createTank, createWater, updateWaterSurface } = useTank()
const { createAll: createDecorations } = useDecorations()
const { fishes, createFish, update: updateFish, getCount: getFishCount } = useFish()
const { crabs, createCrab, update: updateCrab, getCount: getCrabCount } = useCrab()
const { bubbles, enabled: bubblesState, update: updateBubbles, setEnabled: setBubblesEnabled, isEnabled } = useBubbles()

// ============ 初始化 ============
const init = () => {
  // 环境校验
  const errors = checkEnvironment()
  if (errors.length > 0) {
    showError(errors.join('<br>'))
    return false
  }

  try {
    // 创建场景
    scene = new THREE.Scene()
    scene.background = new THREE.Color(config.SCENE.backgroundColor)
    scene.fog = new THREE.FogExp2(config.SCENE.backgroundColor, config.SCENE.fogDensity)

    // 创建相机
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

    // 创建渲染器
    renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    containerRef.value.appendChild(renderer.domElement)

    // 轨道控制器
    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.minDistance = config.CAMERA.minDistance
    controls.maxDistance = config.CAMERA.maxDistance

    // 初始化各个系统
    initLights(scene)
    createTank(scene, config.TANK)
    createWater(scene, config.TANK, config.WATER_COLORS[0])
    createDecorations(scene)

    // 添加初始小鱼
    for (let i = 0; i < config.FISH.initialCount; i++) {
      createFish(scene, config.TANK, config.FISH)
    }

    // 添加初始螃蟹
    for (let i = 0; i < config.CRAB.initialCount; i++) {
      createCrab(scene, config.TANK, config.CRAB)
    }

    // 窗口调整
    window.addEventListener('resize', onWindowResize)

    isInitialized = true
    console.log('[FishTank] 初始化完成')
    return true

  } catch (error) {
    showError('初始化失败: ' + error.message)
    console.error(error)
    return false
  }
}

// ============ 环境校验 ============
const checkEnvironment = () => {
  const errors = []

  // 检查 WebGL 支持
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) {
      errors.push('浏览器不支持 WebGL')
    }
  } catch (e) {
    errors.push('WebGL 检测失败: ' + e.message)
  }

  // 检查容器元素
  if (!containerRef.value) {
    errors.push('找不到容器元素')
  }

  return errors
}

const showError = (message) => {
  console.error('[FishTank Error] ' + message)
  if (containerRef.value) {
    containerRef.value.innerHTML = '<div style="color: #ff6b6b; padding: 20px; text-align: center; font-family: Arial;">' +
      '<h2>⚠️ 加载失败</h2><p>' + message + '</p>' +
      '<p style="font-size: 14px; color: #888;">请刷新页面重试，或检查浏览器控制台获取详细信息</p></div>'
  }
}

// ============ 动画循环 ============
const animate = () => {
  if (!isInitialized) return

  animationId = requestAnimationFrame(animate)

  try {
    const time = performance.now() * 0.001

    controls.update()
    updateFish(time, config.TANK)
    updateCrab(time, config.TANK)
    updateBubbles(scene, config.TANK, config.BUBBLES.spawnRate)
    updateWaterSurface(scene, time)

    renderer.render(scene, camera)
  } catch (error) {
    console.error('[FishTank] 动画循环错误:', error)
  }
}

// ============ 窗口调整 ============
const onWindowResize = () => {
  if (!isInitialized) return

  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
}

// ============ 交互函数 ============
const handleAddFish = () => {
  if (!isInitialized) {
    console.warn('[FishTank] 场景未初始化')
    return
  }

  const fish = createFish(scene, config.TANK, config.FISH)
  if (fish) {
    console.log('[FishTank] 添加小鱼成功，当前数量: ' + getFishCount())
  }
}

const handleAddCrab = () => {
  if (!isInitialized) {
    console.warn('[FishTank] 场景未初始化')
    return
  }

  const crab = createCrab(scene, config.TANK, config.CRAB)
  if (crab) {
    console.log('[FishTank] 添加螃蟹成功，当前数量: ' + getCrabCount())
  }
}

const handleToggleBubbles = () => {
  if (!isInitialized) return
  const newState = !isEnabled()
  setBubblesEnabled(newState)
  bubblesEnabled.value = newState
  console.log('[FishTank] 气泡: ' + (newState ? '开启' : '关闭'))
}

// ============ 生命周期 ============
onMounted(() => {
  if (init()) {
    animate()
  }
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('resize', onWindowResize)
  
  // 清理 Three.js 资源
  if (renderer) {
    renderer.dispose()
  }
})
</script>

<style scoped>
.fishtank-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
}

.canvas-container {
  width: 100%;
  height: 100%;
}

.info {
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

.controls {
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
