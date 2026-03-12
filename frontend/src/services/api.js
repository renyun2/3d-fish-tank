// API 服务 - 与后端通信
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export const api = {
  // 获取鱼缸状态
  async getStatus() {
    const response = await fetch(`${API_BASE_URL}/status`)
    if (!response.ok) {
      throw new Error('获取状态失败')
    }
    return response.json()
  },

  // 更新鱼缸状态
  async updateStatus(fishCount, crabCount) {
    const response = await fetch(`${API_BASE_URL}/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ fish_count: fishCount, crab_count: crabCount })
    })
    if (!response.ok) {
      throw new Error('更新状态失败')
    }
    return response.json()
  },

  // 添加小鱼
  async addFish() {
    const response = await fetch(`${API_BASE_URL}/fish/add`, {
      method: 'POST'
    })
    if (!response.ok) {
      throw new Error('添加小鱼失败')
    }
    return response.json()
  },

  // 添加螃蟹
  async addCrab() {
    const response = await fetch(`${API_BASE_URL}/crab/add`, {
      method: 'POST'
    })
    if (!response.ok) {
      throw new Error('添加螃蟹失败')
    }
    return response.json()
  }
}
