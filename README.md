# 🐠 3D 鱼缸 - Three.js 实现

一个使用 Three.js 实现的交互式 3D 鱼缸项目，包含逼真的水效果、游动的小鱼、水草、珊瑚等装饰物。

![Three.js](https://img.shields.io/badge/Three.js-r128-blue)
![Docker](https://img.shields.io/badge/Docker-Ready-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

## ✨ 功能特点

- 🏊 **逼真的鱼群游动** - 多条小鱼在鱼缸中自由游动，具有自然的摆尾动画
- 💧 **动态水面效果** - 模拟真实的水面波纹效果
- 🫧 **气泡系统** - 从底部自动升起的气泡效果
- 🌿 **丰富的装饰** - 水草、珊瑚、石头、贝壳、宝箱等
- 🖱️ **交互控制** - 鼠标拖拽旋转视角，滚轮缩放，点击添加小鱼

## 📁 项目结构

```
label-2403/
├── index.html          # 主页面
├── js/
│   ├── config.js       # 配置常量
│   ├── lights.js       # 灯光系统
│   ├── tank.js         # 鱼缸和水体
│   ├── decorations.js  # 装饰物
│   ├── fish.js         # 小鱼系统
│   ├── bubbles.js      # 气泡系统
│   └── main.js         # 主入口（初始化+错误处理）
├── .github/
│   └── copilot-instructions.md  # AI 编码指南
├── Dockerfile          # Docker 构建文件
├── docker-compose.yml  # Docker Compose 配置
├── nginx.conf          # Nginx 配置
├── .dockerignore       # Docker 忽略文件
└── README.md           # 项目说明
```

## 🚀 快速开始

### 方式一：Docker 运行（推荐）

确保已安装 Docker 和 Docker Compose。

```bash
# 构建并启动容器
docker-compose up -d --build

# 查看运行状态
docker-compose ps

# 停止容器
docker-compose down
```

启动后访问：**http://localhost:8080**

### 方式二：直接运行

使用任何静态文件服务器运行：

```bash
# 使用 Python
python -m http.server 8080

# 或使用 Node.js (需安装 http-server)
npx http-server -p 8080

# 或使用 VS Code Live Server 插件
```

然后访问：**http://localhost:8080**

## 🎮 操作说明

| 操作 | 效果 |
|------|------|
| 鼠标左键拖拽 | 旋转视角 |
| 鼠标滚轮 | 缩放 |
| 添加小鱼按钮 | 增加一条新的小鱼（最多20条）|

## 🛠️ 技术栈

- **Three.js r128** - 3D 渲染引擎
- **OrbitControls** - 相机控制器
- **Nginx** - Web 服务器
- **Docker** - 容器化部署

## 📐 鱼缸场景组成

### 鱼缸本体
- 透明玻璃材质的四面墙壁
- 金属质感的边框
- 沙子底部

### 小鱼模型
- 流线型鱼身
- 摆动的尾鳍
- 可爱的眼睛
- 自然的游动轨迹

### 装饰物
- 🌿 随水流摆动的水草
- 🪸 彩色珊瑚
- 🪨 形态各异的石头
- 🐚 粉色贝壳
- 💰 神秘的宝箱

### 特效
- 💧 动态水面波纹
- 🫧 上升的气泡
- 💡 水下光照效果

## 🎨 自定义配置

### 修改鱼缸尺寸

编辑 `js/main.js` 中的 `TANK` 对象：

```javascript
const TANK = {
    width: 12,   // 宽度
    height: 8,   // 高度
    depth: 8     // 深度
};
```

### 修改初始鱼数量

在 `init()` 函数中修改循环次数：

```javascript
for (let i = 0; i < 8; i++) {  // 修改这里的数字
    createFish();
}
```

### 添加新的水色

在 `waterColors` 数组中添加颜色：

```javascript
const waterColors = [0x006994, 0x1a5f7a, 0x2d6a4f, 0x3d5a80, 0x新颜色];
```

## 📝 Docker 命令参考

```bash
# 构建镜像
docker build -t 3d-fishtank .

# 运行容器
docker run -d -p 8080:80 --name fishtank 3d-fishtank

# 查看日志
docker logs fishtank

# 进入容器
docker exec -it fishtank sh

# 停止并删除容器
docker stop fishtank && docker rm fishtank
```

## 🔧 开发说明

### 本地开发

1. 克隆项目
2. 使用 Live Server 或其他静态服务器运行
3. 修改 `js/main.js` 进行开发
4. 刷新浏览器查看效果

### 添加新功能

- 新的装饰物：参考 `createRock()` 或 `createCoral()` 函数
- 新的鱼种类：修改 `createFish()` 函数中的几何体和材质
- 新的交互：在 HTML 中添加按钮，在 JS 中添加对应函数

## 📄 许可证

MIT License - 可自由使用和修改

## 🙏 致谢

- [Three.js](https://threejs.org/) - 强大的 3D 库
- [Docker](https://www.docker.com/) - 容器化平台

---

**享受你的虚拟水族馆！** 🐠🐡🐟
