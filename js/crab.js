// 螃蟹模块
// ====================================

const CrabSystem = {
    crabs: [],

    /**
     * 创建一只螃蟹
     * @param {THREE.Scene} scene - Three.js 场景对象
     * @param {Object} tankSize - 鱼缸尺寸
     * @param {Object} config - 螃蟹配置
     * @returns {THREE.Group|null} 螃蟹对象
     */
    createCrab: function(scene, tankSize, config) {
        if (!scene || !tankSize) {
            console.error('[CrabSystem] 参数不能为空');
            return null;
        }

        config = config || { maxCount: 5, minScale: 0.6, maxScale: 1.0 };

        if (this.crabs.length >= config.maxCount) {
            console.warn('[CrabSystem] 已达到螃蟹数量上限: ' + config.maxCount);
            return null;
        }

        const TANK = tankSize;
        const crab = new THREE.Group();

        // 螃蟹主色调 - 红色系
        const crabColor = new THREE.Color(0xff4422);
        const underBodyColor = new THREE.Color(0xffaa88);

        // 螃蟹身体 - 扁圆形
        const bodyGeometry = new THREE.SphereGeometry(0.5, 16, 12);
        bodyGeometry.scale(1.2, 0.5, 1.0);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: crabColor,
            roughness: 0.4,
            metalness: 0.1
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        crab.add(body);

        // 腹部
        const underBodyGeometry = new THREE.SphereGeometry(0.4, 12, 8);
        underBodyGeometry.scale(1.0, 0.3, 0.8);
        const underBodyMaterial = new THREE.MeshStandardMaterial({
            color: underBodyColor,
            roughness: 0.3
        });
        const underBody = new THREE.Mesh(underBodyGeometry, underBodyMaterial);
        underBody.position.y = -0.2;
        crab.add(underBody);

        // 眼睛
        const eyeStemGeometry = new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8);
        const eyeStemMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
        const eyeGeometry = new THREE.SphereGeometry(0.06, 8, 8);
        const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });

        [-1, 1].forEach(side => {
            const eyeStem = new THREE.Mesh(eyeStemGeometry, eyeStemMaterial);
            eyeStem.position.set(side * 0.3, 0.2, 0.4);
            eyeStem.rotation.x = Math.PI / 6;
            crab.add(eyeStem);

            const eye = new THREE.Mesh(eyeGeometry, eyeMaterial);
            eye.position.set(side * 0.32, 0.3, 0.45);
            crab.add(eye);
        });

        // 蟹钳
        const clawColor = new THREE.Color(0xff3311);
        const clawMaterial = new THREE.MeshStandardMaterial({
            color: clawColor,
            roughness: 0.4
        });

        [-1, 1].forEach(side => {
            const claw = new THREE.Group();

            const armGeometry = new THREE.CylinderGeometry(0.06, 0.05, 0.3, 8);
            const arm = new THREE.Mesh(armGeometry, clawMaterial);
            arm.rotation.z = side * Math.PI / 6;
            claw.add(arm);

            const clawBaseGeometry = new THREE.BoxGeometry(0.1, 0.15, 0.1);
            const clawBase = new THREE.Mesh(clawBaseGeometry, clawMaterial);
            clawBase.position.y = 0.2;
            clawBase.rotation.z = side * Math.PI / 6;
            claw.add(clawBase);

            const clawUpperGeometry = new THREE.BoxGeometry(0.08, 0.12, 0.04);
            const clawUpper = new THREE.Mesh(clawUpperGeometry, clawMaterial);
            clawUpper.position.set(side * 0.03, 0.28, 0.03);
            clawUpper.rotation.z = side * 0.3;
            clawUpper.name = 'clawUpper';
            claw.add(clawUpper);

            const clawLowerGeometry = new THREE.BoxGeometry(0.08, 0.12, 0.04);
            const clawLower = new THREE.Mesh(clawLowerGeometry, clawMaterial);
            clawLower.position.set(side * -0.03, 0.28, -0.03);
            clawLower.rotation.z = side * -0.3;
            clawLower.name = 'clawLower';
            claw.add(clawLower);

            claw.position.set(side * 0.4, 0.1, 0.3);
            claw.rotation.y = side * 0.5;
            claw.name = 'claw';
            crab.add(claw);
        });

        // 螃蟹腿
        const legGeometry = new THREE.CylinderGeometry(0.04, 0.02, 0.3, 6);
        const legMaterial = new THREE.MeshStandardMaterial({
            color: clawColor,
            roughness: 0.4
        });

        for (let i = 0; i < 4; i++) {
            [-1, 1].forEach(side => {
                const leg = new THREE.Group();

                const upperLeg = new THREE.Mesh(legGeometry, legMaterial);
                upperLeg.position.y = -0.15;
                upperLeg.rotation.x = -Math.PI / 3;
                leg.add(upperLeg);

                const lowerLeg = new THREE.Mesh(legGeometry, legMaterial);
                lowerLeg.position.y = -0.3;
                lowerLeg.rotation.x = -Math.PI / 1.5;
                lowerLeg.name = 'lowerLeg';
                leg.add(lowerLeg);

                const zPos = -0.2 + i * 0.2;
                leg.position.set(side * 0.5, 0.1, zPos);
                leg.rotation.y = side * (0.3 + i * 0.1);
                leg.rotation.z = side * -0.3;
                leg.name = 'leg';
                crab.add(leg);
            });
        }

        // 螃蟹的缩放
        const scale = config.minScale + Math.random() * (config.maxScale - config.minScale);
        crab.scale.set(scale, scale, scale);

        // 初始位置 - 底部
        crab.position.set(
            (Math.random() - 0.5) * (TANK.width - 2),
            0.5,
            (Math.random() - 0.5) * (TANK.depth - 2)
        );

        // 随机朝向
        crab.rotation.y = Math.random() * Math.PI * 2;

        // 移动属性 - 螃蟹移动较慢，横向移动为主
        crab.userData = {
            velocity: new THREE.Vector3(
                (Math.random() - 0.5) * 0.01,
                0,
                (Math.random() - 0.5) * 0.01
            ),
            speed: 0.005 + Math.random() * 0.01,
            turnSpeed: 0.01 + Math.random() * 0.01,
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: 1 + Math.random() * 1,
            isWalking: true,
            walkCycle: 0
        };

        scene.add(crab);
        this.crabs.push(crab);

        return crab;
    },

    /**
     * 更新所有螃蟹
     * @param {number} time - 当前时间
     * @param {Object} tankSize - 鱼缸尺寸
     */
    update: function(time, tankSize) {
        const TANK = tankSize;
        const bounds = {
            x: (TANK.width - 1) / 2,
            y: { min: 0.5, max: 1 },
            z: (TANK.depth - 1) / 2
        };

        this.crabs.forEach(crab => {
            const data = crab.userData;

            data.walkCycle += data.speed * 20;

            crab.position.x += data.velocity.x;
            crab.position.z += data.velocity.z;

            data.wobble += data.wobbleSpeed * 0.016;
            crab.position.y = bounds.y.min + Math.sin(data.wobble * 2) * 0.02;

            let needsTurn = false;
            const newVelocity = data.velocity.clone();

            if (Math.abs(crab.position.x) > bounds.x) {
                newVelocity.x *= -1;
                crab.position.x = Math.sign(crab.position.x) * bounds.x;
                needsTurn = true;
            }
            if (Math.abs(crab.position.z) > bounds.z) {
                newVelocity.z *= -1;
                crab.position.z = Math.sign(crab.position.z) * bounds.z;
                needsTurn = true;
            }

            if (needsTurn) {
                data.velocity.copy(newVelocity);
            }

            if (Math.random() < 0.008) {
                data.velocity.x += (Math.random() - 0.5) * 0.005;
                data.velocity.z += (Math.random() - 0.5) * 0.005;
            }

            if (Math.random() < 0.002) {
                data.isWalking = !data.isWalking;
            }

            if (data.isWalking) {
                data.velocity.clampLength(0.001, data.speed);
            } else {
                data.velocity.multiplyScalar(0.95);
            }

            if (data.velocity.length() > 0.001) {
                const targetAngle = Math.atan2(data.velocity.x, data.velocity.z);
                let angleDiff = targetAngle - crab.rotation.y;
                while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
                while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
                crab.rotation.y += angleDiff * data.turnSpeed;
            }

            crab.children.forEach(child => {
                if (child.name === 'leg') {
                    child.children.forEach(part => {
                        if (part.name === 'lowerLeg') {
                            part.rotation.x = -Math.PI / 1.5 + Math.sin(data.walkCycle + child.position.z * 2) * 0.2;
                        }
                    });
                }
                if (child.name === 'claw') {
                    child.children.forEach(part => {
                        if (part.name === 'clawUpper') {
                            const side = Math.sign(child.position.x);
                            part.rotation.z = side * (0.3 + Math.sin(time * 2 + child.position.z) * 0.1);
                        }
                        if (part.name === 'clawLower') {
                            const side = Math.sign(child.position.x);
                            part.rotation.z = side * (-0.3 + Math.sin(time * 2 + child.position.z + 0.5) * 0.1);
                        }
                    });
                }
            });
        });
    },

    /**
     * 获取当前螃蟹数量
     * @returns {number}
     */
    getCount: function() {
        return this.crabs.length;
    }
};

window.CrabSystem = CrabSystem;
