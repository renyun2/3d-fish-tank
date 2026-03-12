// 3D鱼缸场景 - 主入口
// ====================================
// 模块化架构：config → lights → tank → decorations → fish → bubbles
// ====================================

(function() {
    'use strict';

    // ============ 环境校验 ============
    function checkEnvironment() {
        const errors = [];

        // 检查 Three.js
        if (typeof THREE === 'undefined') {
            errors.push('Three.js 未加载，请检查网络连接或 CDN 可用性');
        }

        // 检查 OrbitControls
        if (typeof THREE !== 'undefined' && typeof THREE.OrbitControls === 'undefined') {
            errors.push('OrbitControls 未加载');
        }

        // 检查 WebGL 支持
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (!gl) {
                errors.push('浏览器不支持 WebGL');
            }
        } catch (e) {
            errors.push('WebGL 检测失败: ' + e.message);
        }

        // 检查容器元素
        if (!document.getElementById('container')) {
            errors.push('找不到容器元素 #container');
        }

        // 检查模块加载
        const modules = ['FishTankConfig', 'LightSystem', 'TankSystem', 'DecorationSystem', 'FishSystem', 'BubbleSystem', 'CrabSystem'];
        modules.forEach(function(module) {
            if (typeof window[module] === 'undefined') {
                errors.push('模块 ' + module + ' 未加载');
            }
        });

        return errors;
    }

    function showError(message) {
        console.error('[FishTank Error] ' + message);
        const container = document.getElementById('container');
        if (container) {
            container.innerHTML = '<div style="color: #ff6b6b; padding: 20px; text-align: center; font-family: Arial;">' +
                '<h2>⚠️ 加载失败</h2><p>' + message + '</p>' +
                '<p style="font-size: 14px; color: #888;">请刷新页面重试，或检查浏览器控制台获取详细信息</p></div>';
        }
    }

    // ============ 全局变量 ============
    let scene, camera, renderer, controls;
    let config;
    let isInitialized = false;

    // ============ 初始化 ============
    function init() {
        // 环境校验
        const errors = checkEnvironment();
        if (errors.length > 0) {
            showError(errors.join('<br>'));
            return false;
        }

        try {
            config = window.FishTankConfig;

            // 创建场景
            scene = new THREE.Scene();
            scene.background = new THREE.Color(config.SCENE.backgroundColor);
            scene.fog = new THREE.FogExp2(config.SCENE.backgroundColor, config.SCENE.fogDensity);

            // 创建相机
            camera = new THREE.PerspectiveCamera(
                config.CAMERA.fov,
                window.innerWidth / window.innerHeight,
                config.CAMERA.near,
                config.CAMERA.far
            );
            camera.position.set(
                config.CAMERA.position.x,
                config.CAMERA.position.y,
                config.CAMERA.position.z
            );

            // 创建渲染器
            renderer = new THREE.WebGLRenderer({ antialias: true });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 限制像素比以提高性能
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            document.getElementById('container').appendChild(renderer.domElement);

            // 轨道控制器
            controls = new THREE.OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.05;
            controls.minDistance = config.CAMERA.minDistance;
            controls.maxDistance = config.CAMERA.maxDistance;

            // 初始化各个系统
            LightSystem.init(scene);
            TankSystem.createTank(scene, config.TANK);
            TankSystem.createWater(scene, config.TANK, config.WATER_COLORS[0]);
            DecorationSystem.createAll(scene);

            // 添加初始小鱼
            for (let i = 0; i < config.FISH.initialCount; i++) {
                FishSystem.createFish(scene, config.TANK, config.FISH);
            }

            // 添加初始螃蟹
            for (let i = 0; i < config.CRAB.initialCount; i++) {
                CrabSystem.createCrab(scene, config.TANK, config.CRAB);
            }

            // 窗口调整
            window.addEventListener('resize', onWindowResize);

            isInitialized = true;
            console.log('[FishTank] 初始化完成');
            return true;

        } catch (error) {
            showError('初始化失败: ' + error.message);
            console.error(error);
            return false;
        }
    }

    // ============ 动画循环 ============
    function animate() {
        if (!isInitialized) return;

        requestAnimationFrame(animate);

        try {
            const time = performance.now() * 0.001;

            controls.update();
            FishSystem.update(time, config.TANK);
            CrabSystem.update(time, config.TANK);
            BubbleSystem.update(scene, config.TANK, config.BUBBLES.spawnRate);
            TankSystem.updateWaterSurface(scene, time);

            renderer.render(scene, camera);
        } catch (error) {
            console.error('[FishTank] 动画循环错误:', error);
        }
    }

    // ============ 窗口调整 ============
    function onWindowResize() {
        if (!isInitialized) return;

        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    // ============ 全局交互函数 ============
    window.addFish = function() {
        if (!isInitialized) {
            console.warn('[FishTank] 场景未初始化');
            return;
        }

        const fish = FishSystem.createFish(scene, config.TANK, config.FISH);
        if (fish) {
            console.log('[FishTank] 添加小鱼成功，当前数量: ' + FishSystem.getCount());
        }
    };

    window.addCrab = function() {
        if (!isInitialized) {
            console.warn('[FishTank] 场景未初始化');
            return;
        }

        const crab = CrabSystem.createCrab(scene, config.TANK, config.CRAB);
        if (crab) {
            console.log('[FishTank] 添加螃蟹成功，当前数量: ' + CrabSystem.getCount());
        }
    };

    window.toggleBubbles = function() {
        if (!isInitialized) return;
        BubbleSystem.setEnabled(!BubbleSystem.isEnabled());
        console.log('[FishTank] 气泡: ' + (BubbleSystem.isEnabled() ? '开启' : '关闭'));
    };

    // ============ 启动 ============
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            if (init()) {
                animate();
            }
        });
    } else {
        if (init()) {
            animate();
        }
    }

})();
