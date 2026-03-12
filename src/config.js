import * as THREE from 'three';

const FishTankConfig = {
    TANK: {
        width: 12,
        height: 8,
        depth: 8
    },
    FISH: {
        maxCount: 20,
        initialCount: 8,
        minScale: 0.8,
        maxScale: 1.4
    },
    BUBBLES: {
        enabled: true,
        spawnRate: 0.05,
        minSpeed: 0.02,
        maxSpeed: 0.05
    },
    CRAB: {
        maxCount: 3,
        initialCount: 2,
        minScale: 0.9,
        maxScale: 1.3
    },
    WATER_COLORS: [0x006994, 0x1a5f7a, 0x2d6a4f, 0x3d5a80],
    CAMERA: {
        fov: 60,
        near: 0.1,
        far: 1000,
        position: { x: 15, y: 10, z: 15 },
        minDistance: 10,
        maxDistance: 40
    },
    SCENE: {
        backgroundColor: 0x1a1a2e,
        fogDensity: 0.02
    }
};

export default FishTankConfig;
