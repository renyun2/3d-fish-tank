// 配置常量模块
// ====================================

const FishTankConfig = {
    // 鱼缸尺寸
    TANK: {
        width: 12,
        height: 8,
        depth: 8
    },

    // 小鱼配置
    FISH: {
        maxCount: 20,
        initialCount: 8,
        minScale: 0.8,
        maxScale: 1.4
    },

    // 气泡配置
    BUBBLES: {
        enabled: true,
        spawnRate: 0.05,
        minSpeed: 0.02,
        maxSpeed: 0.05
    },

    // 螃蟹配置
    CRAB: {
        maxCount: 3,
        initialCount: 2,
        minScale: 0.9,
        maxScale: 1.3
    },

    // 水体颜色
    WATER_COLORS: [0x006994, 0x1a5f7a, 0x2d6a4f, 0x3d5a80],

    // 相机配置
    CAMERA: {
        fov: 60,
        near: 0.1,
        far: 1000,
        position: { x: 15, y: 10, z: 15 },
        minDistance: 10,
        maxDistance: 40
    },

    // 场景配置
    SCENE: {
        backgroundColor: 0x1a1a2e,
        fogDensity: 0.02
    }
};

// 导出到全局
window.FishTankConfig = FishTankConfig;
