import * as THREE from 'three'
import { api } from '../services/api.js'

export const FishSystem = {
  fishes: [],
  targetCount: 0,
  isSyncing: false,

  /**
   * 从服务器同步小鱼数量
   */
  async syncFromServer() {
    try {
      const status = await api.getStatus()
      this.targetCount = status.fish_count
      return this.targetCount
    } catch (error) {
      console.error('[FishSystem] 同步失败:', error)
      return this.fishes.length
    }
  },

  /**
   * 创建一条小鱼
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {Object} tankSize - 鱼缸尺寸
   * @param {Object} config - 小鱼配置
   * @returns {THREE.Group|null} 小鱼对象
   */
  createFish: function(scene, tankSize, config) {
    if (!scene || !tankSize) {
      console.error('[FishSystem] 参数不能为空')
      return null
    }

    config = config || { maxCount: 20, minScale: 0.8, maxScale: 1.4 }

    if (this.fishes.length >= config.maxCount) {
      console.warn('[FishSystem] 已达到小鱼数量上限: ' + config.maxCount)
      return null
    }

    const TANK = tankSize
    const fish = new THREE.Group()

    // 鱼的颜色
    const hue = Math.random()
    const fishColor = new THREE.Color().setHSL(hue, 0.8, 0.5)
    const finColor = new THREE.Color().setHSL(hue + 0.1, 0.7, 0.6)

    // 鱼身
    const bodyGeometry = new THREE.SphereGeometry(0.3, 16, 12)
    bodyGeometry.scale(1.5, 0.8, 0.6)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: fishColor,
      roughness: 0.3,
      metalness: 0.2
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    fish.add(body)

    // 鱼头
    const headGeometry = new THREE.SphereGeometry(0.2, 12, 10)
    headGeometry.scale(1, 0.9, 0.8)
    const head = new THREE.Mesh(headGeometry, bodyMaterial)
    head.position.x = 0.35
    fish.add(head)

    // 眼睛
    const eyeGeometry = new THREE.SphereGeometry(0.05, 8, 8)
    const eyeWhiteMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff })
    const eyeBlackMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 })

    ;[-1, 1].forEach(side => {
      const eyeWhite = new THREE.Mesh(eyeGeometry, eyeWhiteMaterial)
      eyeWhite.position.set(0.45, 0.05, side * 0.12)
      fish.add(eyeWhite)

      const pupilGeometry = new THREE.SphereGeometry(0.025, 6, 6)
      const pupil = new THREE.Mesh(pupilGeometry, eyeBlackMaterial)
      pupil.position.set(0.48, 0.05, side * 0.14)
      fish.add(pupil)
    })

    // 尾鳍
    const tailShape = new THREE.Shape()
    tailShape.moveTo(0, 0)
    tailShape.quadraticCurveTo(-0.3, 0.2, -0.4, 0.3)
    tailShape.lineTo(-0.3, 0)
    tailShape.lineTo(-0.4, -0.3)
    tailShape.quadraticCurveTo(-0.3, -0.2, 0, 0)

    const tailGeometry = new THREE.ShapeGeometry(tailShape)
    const finMaterial = new THREE.MeshStandardMaterial({
      color: finColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8
    })
    const tail = new THREE.Mesh(tailGeometry, finMaterial)
    tail.position.x = -0.4
    tail.rotation.y = Math.PI / 2
    tail.name = 'tail'
    fish.add(tail)

    // 背鳍
    const dorsalShape = new THREE.Shape()
    dorsalShape.moveTo(0, 0)
    dorsalShape.quadraticCurveTo(0.1, 0.25, 0, 0.3)
    dorsalShape.quadraticCurveTo(-0.15, 0.2, -0.2, 0)
    dorsalShape.lineTo(0, 0)

    const dorsalGeometry = new THREE.ShapeGeometry(dorsalShape)
    const dorsal = new THREE.Mesh(dorsalGeometry, finMaterial)
    dorsal.position.set(0, 0.2, 0)
    dorsal.rotation.x = Math.PI / 2
    fish.add(dorsal)

    // 侧鳍
    const sideFinShape = new THREE.Shape()
    sideFinShape.moveTo(0, 0)
    sideFinShape.quadraticCurveTo(0.1, -0.1, 0, -0.15)
    sideFinShape.quadraticCurveTo(-0.05, -0.1, 0, 0)

    ;[-1, 1].forEach(side => {
      const sideFinGeometry = new THREE.ShapeGeometry(sideFinShape)
      const sideFin = new THREE.Mesh(sideFinGeometry, finMaterial)
      sideFin.position.set(0.1, -0.05, side * 0.15)
      sideFin.rotation.y = side * 0.5
      sideFin.name = 'sideFin'
      fish.add(sideFin)
    })

    // 鱼的缩放
    const scale = config.minScale + Math.random() * (config.maxScale - config.minScale)
    fish.scale.set(scale, scale, scale)

    // 初始位置
    fish.position.set(
      (Math.random() - 0.5) * (TANK.width - 2),
      1 + Math.random() * (TANK.height - 3),
      (Math.random() - 0.5) * (TANK.depth - 2)
    )

    // 随机朝向
    fish.rotation.y = Math.random() * Math.PI * 2

    // 游动属性
    fish.userData = {
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.01,
        (Math.random() - 0.5) * 0.02
      ),
      speed: 0.01 + Math.random() * 0.02,
      turnSpeed: 0.02 + Math.random() * 0.02,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 2 + Math.random() * 2,
      targetY: fish.position.y
    }

    scene.add(fish)
    this.fishes.push(fish)

    return fish
  },

  /**
   * 初始化小鱼 - 从服务器获取数量并创建
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {Object} tankSize - 鱼缸尺寸
   * @param {Object} config - 小鱼配置
   */
  async init(scene, tankSize, config) {
    // 从服务器获取数量
    await this.syncFromServer()
    
    // 创建小鱼
    const count = this.targetCount || config?.initialCount || 8
    for (let i = 0; i < count; i++) {
      this.createFish(scene, tankSize, config)
    }
    console.log('[FishSystem] 初始化完成，小鱼数量:', this.fishes.length)
  },

  /**
   * 添加小鱼并同步到服务器
   * @param {THREE.Scene} scene - Three.js 场景对象
   * @param {Object} tankSize - 鱼缸尺寸
   * @param {Object} config - 小鱼配置
   */
  async addFish(scene, tankSize, config) {
    if (this.fishes.length >= (config?.maxCount || 20)) {
      console.warn('[FishSystem] 已达到小鱼数量上限')
      return null
    }

    try {
      // 先调用后端API
      await api.addFish()
      // 然后创建小鱼
      const fish = this.createFish(scene, tankSize, config)
      if (fish) {
        console.log('[FishSystem] 添加小鱼成功，当前数量:', this.fishes.length)
      }
      return fish
    } catch (error) {
      console.error('[FishSystem] 添加小鱼失败:', error)
      return null
    }
  },

  /**
   * 更新所有小鱼
   * @param {number} time - 当前时间
   * @param {Object} tankSize - 鱼缸尺寸
   */
  update: function(time, tankSize) {
    const TANK = tankSize
    const bounds = {
      x: (TANK.width - 1) / 2,
      y: { min: 1.5, max: TANK.height - 1 },
      z: (TANK.depth - 1) / 2
    }

    this.fishes.forEach(fish => {
      const data = fish.userData

      // 更新位置
      fish.position.add(data.velocity)

      // 添加自然摆动
      data.wobble += data.wobbleSpeed * 0.016
      fish.position.y += Math.sin(data.wobble) * 0.002

      // 边界检测与转向
      let needsTurn = false
      const newVelocity = data.velocity.clone()

      if (Math.abs(fish.position.x) > bounds.x) {
        newVelocity.x *= -1
        fish.position.x = Math.sign(fish.position.x) * bounds.x
        needsTurn = true
      }
      if (fish.position.y < bounds.y.min || fish.position.y > bounds.y.max) {
        newVelocity.y *= -1
        fish.position.y = Math.max(bounds.y.min, Math.min(bounds.y.max, fish.position.y))
      }
      if (Math.abs(fish.position.z) > bounds.z) {
        newVelocity.z *= -1
        fish.position.z = Math.sign(fish.position.z) * bounds.z
        needsTurn = true
      }

      if (needsTurn) {
        data.velocity.copy(newVelocity)
      }

      // 随机改变方向
      if (Math.random() < 0.005) {
        data.velocity.x += (Math.random() - 0.5) * 0.01
        data.velocity.z += (Math.random() - 0.5) * 0.01
      }
      if (Math.random() < 0.01) {
        data.velocity.y += (Math.random() - 0.5) * 0.005
      }

      // 限制速度
      data.velocity.clampLength(0, data.speed)

      // 朝向游动方向
      if (data.velocity.length() > 0.001) {
        const targetAngle = Math.atan2(data.velocity.x, data.velocity.z)
        let angleDiff = targetAngle - fish.rotation.y
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2
        fish.rotation.y += angleDiff * data.turnSpeed
      }

      // 尾巴摆动
      fish.children.forEach(child => {
        if (child.name === 'tail') {
          child.rotation.z = Math.sin(time * 8 + data.wobble) * 0.3
        }
        if (child.name === 'sideFin') {
          child.rotation.x = Math.sin(time * 6 + data.wobble) * 0.2
        }
      })
    })
  },

  /**
   * 获取当前小鱼数量
   * @returns {number}
   */
  getCount: function() {
    return this.fishes.length
  }
}
