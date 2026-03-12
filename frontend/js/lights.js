// 灯光系统模块
// ====================================

const LightSystem = {
    /**
     * 初始化场景灯光
     * @param {THREE.Scene} scene - Three.js 场景对象
     */
    init: function(scene) {
        if (!scene) {
            console.error('[LightSystem] 场景对象不能为空');
            return;
        }

        // 环境光
        const ambientLight = new THREE.AmbientLight(0x404080, 0.5);
        scene.add(ambientLight);

        // 主光源
        const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
        mainLight.position.set(10, 20, 10);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 2048;
        mainLight.shadow.mapSize.height = 2048;
        scene.add(mainLight);

        // 顶部蓝光（模拟水面光线）
        const topLight = new THREE.SpotLight(0x00aaff, 0.6);
        topLight.position.set(0, 15, 0);
        topLight.angle = Math.PI / 4;
        topLight.penumbra = 0.5;
        scene.add(topLight);

        // 点光源（水下效果）
        const pointLight1 = new THREE.PointLight(0x00ffff, 0.3, 20);
        pointLight1.position.set(-5, 2, 0);
        scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0xff6600, 0.2, 15);
        pointLight2.position.set(5, 1, 3);
        scene.add(pointLight2);

        console.log('[LightSystem] 灯光系统初始化完成');
    }
};

window.LightSystem = LightSystem;
