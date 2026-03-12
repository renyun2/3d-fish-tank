# Copilot Instructions - 3D 鱼缸项目

## 项目概述

这是一个基于 **Three.js r128** 的纯前端 3D 鱼缸可视化项目，使用 Docker + Nginx 部署。

## 架构

```
index.html  →  加载 Three.js CDN + 模块化 JS
js/
  config.js       →  配置常量 (FishTankConfig)
  lights.js       →  灯光系统 (LightSystem)
  tank.js         →  鱼缸和水体 (TankSystem)
  decorations.js  →  装饰物 (DecorationSystem)
  fish.js         →  小鱼系统 (FishSystem)
  bubbles.js      →  气泡系统 (BubbleSystem)
  main.js         →  主入口 (初始化+错误处理)
nginx.conf  →  静态文件服务配置
```

**核心数据流**: `main.js:init()` → 环境校验 → 创建场景/相机/渲染器 → 调用各模块初始化 → `animate()` 循环更新

## 关键模式

### Three.js 对象创建模式
所有 3D 对象遵循：`Geometry` + `Material` → `Mesh` → `scene.add()`
```javascript
const geometry = new THREE.SphereGeometry(0.3, 16, 12);
const material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
const mesh = new THREE.Mesh(geometry, material);
scene.add(mesh);
```

### 动画对象模式
需要动画的对象使用 `userData` 存储运动参数：
```javascript
fish.userData = { velocity, speed, wobble, wobbleSpeed };
```
然后在 `updateFishes(time)` 中更新。

### 全局交互函数
暴露给 HTML 按钮的函数挂载到 `window`：
```javascript
window.addFish = function() { ... };
```

## 重要常量

- `TANK` 对象定义鱼缸尺寸 (width: 12, height: 8, depth: 8)
- 小鱼数量上限：20 条
- 边界检测基于 `TANK` 尺寸计算

## 开发命令

```bash
# 启动开发环境（Docker）
docker-compose up -d --build

# 查看状态
docker-compose ps

# 停止
docker-compose down

# 本地开发（无Docker）
python -m http.server 8080
```

访问地址：`http://localhost:8080`

## 添加新功能指南

| 功能类型 | 参考函数 | 说明 |
|---------|---------|------|
| 新装饰物 | `createRock()`, `createCoral()` | 创建几何体+材质，添加到场景 |
| 新鱼种类 | `createFish()` | 修改几何体形状和颜色 |
| 新动画效果 | `updateFishes()` | 在 animate 循环中更新 |
| 新交互按钮 | `window.addFish` | HTML按钮 + window函数 |

## 注意事项

- Three.js 通过 CDN 加载，版本固定为 r128
- 使用 `THREE.OrbitControls` 控制相机（也从 CDN 加载）
- 所有 3D 逻辑集中在 `js/main.js`，无模块化拆分
- 修改后需 `docker-compose up -d --build` 重新构建
