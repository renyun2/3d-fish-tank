// 鱼缸和水体模块
// ====================================

const TankSystem = {
    /**
     * 创建鱼缸
     * @param {THREE.Scene} scene - Three.js 场景对象
     * @param {Object} tankSize - 鱼缸尺寸 {width, height, depth}
     */
    createTank: function(scene, tankSize) {
        if (!scene || !tankSize) {
            console.error('[TankSystem] 参数不能为空');
            return;
        }

        const TANK = tankSize;

        // 鱼缸材质（玻璃效果）
        const glassMaterial = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.15,
            roughness: 0.05,
            metalness: 0,
            side: THREE.DoubleSide
        });

        // 边框材质
        const frameMaterial = new THREE.MeshStandardMaterial({
            color: 0x2c3e50,
            metalness: 0.8,
            roughness: 0.2
        });

        // 创建玻璃面板
        const panels = [
            { size: [TANK.width, TANK.height], pos: [0, TANK.height/2, TANK.depth/2], rot: [0, 0, 0] },
            { size: [TANK.width, TANK.height], pos: [0, TANK.height/2, -TANK.depth/2], rot: [0, 0, 0] },
            { size: [TANK.depth, TANK.height], pos: [TANK.width/2, TANK.height/2, 0], rot: [0, Math.PI/2, 0] },
            { size: [TANK.depth, TANK.height], pos: [-TANK.width/2, TANK.height/2, 0], rot: [0, Math.PI/2, 0] }
        ];

        panels.forEach(panel => {
            const geometry = new THREE.PlaneGeometry(panel.size[0], panel.size[1]);
            const mesh = new THREE.Mesh(geometry, glassMaterial);
            mesh.position.set(...panel.pos);
            mesh.rotation.set(...panel.rot);
            scene.add(mesh);
        });

        // 底部
        const bottomGeometry = new THREE.BoxGeometry(TANK.width, 0.3, TANK.depth);
        const bottomMaterial = new THREE.MeshStandardMaterial({
            color: 0x8b7355,
            roughness: 0.9
        });
        const bottom = new THREE.Mesh(bottomGeometry, bottomMaterial);
        bottom.position.y = 0.15;
        bottom.receiveShadow = true;
        scene.add(bottom);

        // 沙子层
        this._createSand(scene, TANK);

        // 边框
        const frameGeometry = new THREE.BoxGeometry(TANK.width + 0.4, 0.3, TANK.depth + 0.4);
        const topFrame = new THREE.Mesh(frameGeometry, frameMaterial);
        topFrame.position.y = TANK.height;
        scene.add(topFrame);

        const bottomFrame = new THREE.Mesh(frameGeometry, frameMaterial);
        bottomFrame.position.y = 0;
        scene.add(bottomFrame);

        console.log('[TankSystem] 鱼缸创建完成');
    },

    /**
     * 创建沙子层
     * @private
     */
    _createSand: function(scene, TANK) {
        const sandGeometry = new THREE.BufferGeometry();
        const sandCount = 2000;
        const positions = new Float32Array(sandCount * 3);
        const colors = new Float32Array(sandCount * 3);

        for (let i = 0; i < sandCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * (TANK.width - 1);
            positions[i * 3 + 1] = 0.3 + Math.random() * 0.3;
            positions[i * 3 + 2] = (Math.random() - 0.5) * (TANK.depth - 1);

            const shade = 0.6 + Math.random() * 0.4;
            colors[i * 3] = 0.96 * shade;
            colors[i * 3 + 1] = 0.87 * shade;
            colors[i * 3 + 2] = 0.7 * shade;
        }

        sandGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        sandGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const sandMaterial = new THREE.PointsMaterial({
            size: 0.08,
            vertexColors: true
        });

        const sand = new THREE.Points(sandGeometry, sandMaterial);
        scene.add(sand);
    },

    /**
     * 创建水体
     * @param {THREE.Scene} scene - Three.js 场景对象
     * @param {Object} tankSize - 鱼缸尺寸
     * @param {number} waterColor - 水体颜色
     */
    createWater: function(scene, tankSize, waterColor) {
        if (!scene || !tankSize) {
            console.error('[TankSystem] 参数不能为空');
            return;
        }

        const TANK = tankSize;
        waterColor = waterColor || 0x006994;

        // 水体（半透明体积）
        const waterGeometry = new THREE.BoxGeometry(
            TANK.width - 0.2,
            TANK.height - 0.5,
            TANK.depth - 0.2
        );
        
        const waterMaterial = new THREE.MeshPhysicalMaterial({
            color: waterColor,
            transparent: true,
            opacity: 0.3,
            roughness: 0,
            metalness: 0,
            transmission: 0.9,
            thickness: 5
        });

        const water = new THREE.Mesh(waterGeometry, waterMaterial);
        water.position.y = TANK.height / 2;
        water.name = 'water';
        scene.add(water);

        // 水面波纹效果
        const surfaceGeometry = new THREE.PlaneGeometry(TANK.width - 0.2, TANK.depth - 0.2, 32, 32);
        const surfaceMaterial = new THREE.MeshStandardMaterial({
            color: 0x4fc3f7,
            transparent: true,
            opacity: 0.4,
            side: THREE.DoubleSide
        });
        
        const surface = new THREE.Mesh(surfaceGeometry, surfaceMaterial);
        surface.rotation.x = -Math.PI / 2;
        surface.position.y = TANK.height - 0.3;
        surface.name = 'waterSurface';
        scene.add(surface);

        console.log('[TankSystem] 水体创建完成');
    },

    /**
     * 更新水面波纹
     * @param {THREE.Scene} scene - Three.js 场景对象
     * @param {number} time - 当前时间
     */
    updateWaterSurface: function(scene, time) {
        const surface = scene.getObjectByName('waterSurface');
        if (surface) {
            const positions = surface.geometry.attributes.position;
            for (let i = 0; i < positions.count; i++) {
                const x = positions.getX(i);
                const z = positions.getZ(i);
                positions.setY(i, Math.sin(x * 2 + time * 2) * 0.05 + Math.cos(z * 2 + time * 1.5) * 0.05);
            }
            positions.needsUpdate = true;
        }
    }
};

window.TankSystem = TankSystem;
