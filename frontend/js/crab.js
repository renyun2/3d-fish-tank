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

        config = config || { maxCount: 5, minScale: 0.8, maxScale: 1.2 };

        if (this.crabs.length >= config.maxCount) {
            console.warn('[CrabSystem] 已达到螃蟹数量上限: ' + config.maxCount);
            return null;
        }

        const TANK = tankSize;
        const crab = new THREE.Group();

        // 螃蟹颜色
        const crabColor = new THREE.Color().setHSL(0.05 + Math.random() * 0.05, 0.8, 0.5);
        const shellColor = new THREE.Color().setHSL(0.04 + Math.random() * 0.04, 0.9, 0.4);

        // 蟹壳（身体主体）- 稍微压扁的椭圆
        const shellGeometry = new THREE.SphereGeometry(0.5, 16, 12);
        shellGeometry.scale(1.3, 0.5, 1.0);
        const shellMaterial = new THREE.MeshStandardMaterial({
            color: shellColor,
            roughness: 0.4,
            metalness: 0.3
        });
        const shell = new THREE.Mesh(shellGeometry, shellMaterial);
        shell.position.y = 0.35;
        shell.castShadow = true;
        crab.add(shell);

        // 蟹壳上的纹理/斑点
        for (let i = 0; i < 3; i++) {
            const spotGeometry = new THREE.SphereGeometry(0.06, 8, 8);
            const spotMaterial = new THREE.MeshStandardMaterial({
                color: new THREE.Color().setHSL(0.02, 0.9, 0.3),
                roughness: 0.5
            });
            const spot = new THREE.Mesh(spotGeometry, spotMaterial);
            spot.position.set(
                (Math.random() - 0.5) * 0.7,
                0.55,
                (Math.random() - 0.5) * 0.5
            );
            crab.add(spot);
        }

        // 眼睛柄
        const eyeStalkGeometry = new THREE.CylinderGeometry(0.03, 0.03, 0.25, 8);
        const eyeStalkMaterial = new THREE.MeshStandardMaterial({
            color: crabColor,
            roughness: 0.5
        });

        [-1, 1].forEach(side => {
            const eyeStalk = new THREE.Mesh(eyeStalkGeometry, eyeStalkMaterial);
            eyeStalk.position.set(side * 0.2, 0.55, 0.4);
            eyeStalk.rotation.x = -0.3;
            crab.add(eyeStalk);

            // 眼睛
            const eyeGeometry = new THREE.SphereGeometry(0.06, 10, 10);
            const eyeMaterial = new THREE.MeshStandardMaterial({
                color: 0x000000,
                roughness: 0.1,
                metalness: 0.8
            });
            const eye = new THREE.Mesh(eyeGeometry, eyeMaterial);
            eye.position.set(side * 0.2, 0.7, 0.48);
            eye.name = 'eye' + (side > 0 ? 'Right' : 'Left');
            crab.add(eye);
        });

        // 大螯（钳子）- 从身体前方两侧伸出
        [-1, 1].forEach(side => {
            const clawGroup = new THREE.Group();
            
            // 螯臂第一节 - 从身体向前外侧伸出
            const arm1Geometry = new THREE.CylinderGeometry(0.05, 0.07, 0.35, 8);
            const armMaterial = new THREE.MeshStandardMaterial({
                color: crabColor,
                roughness: 0.5
            });
            const arm1 = new THREE.Mesh(arm1Geometry, armMaterial);
            arm1.position.set(side * 0.15, 0, 0.15);
            arm1.rotation.z = side * 0.4;
            arm1.rotation.x = -0.5;
            clawGroup.add(arm1);

            // 关节
            const jointGeometry = new THREE.SphereGeometry(0.06, 8, 8);
            const joint = new THREE.Mesh(jointGeometry, armMaterial);
            joint.position.set(side * 0.25, -0.05, 0.35);
            clawGroup.add(joint);

            // 螯臂第二节 - 向上向前
            const arm2Geometry = new THREE.CylinderGeometry(0.04, 0.05, 0.3, 8);
            const arm2 = new THREE.Mesh(arm2Geometry, armMaterial);
            arm2.position.set(side * 0.3, 0.1, 0.45);
            arm2.rotation.z = side * -0.3;
            arm2.rotation.x = -0.3;
            clawGroup.add(arm2);

            // 螯掌
            const palmGeometry = new THREE.SphereGeometry(0.12, 12, 10);
            palmGeometry.scale(1, 1.3, 0.7);
            const palm = new THREE.Mesh(palmGeometry, armMaterial);
            palm.position.set(side * 0.35, 0.25, 0.55);
            clawGroup.add(palm);

            // 可动钳指
            const fingerGeometry = new THREE.ConeGeometry(0.05, 0.25, 8);
            
            // 上钳指
            const upperFinger = new THREE.Mesh(fingerGeometry, armMaterial);
            upperFinger.position.set(side * 0.35, 0.4, 0.6);
            upperFinger.rotation.x = -0.4;
            upperFinger.name = 'upperFinger' + (side > 0 ? 'Right' : 'Left');
            clawGroup.add(upperFinger);

            // 下钳指
            const lowerFinger = new THREE.Mesh(fingerGeometry, armMaterial);
            lowerFinger.position.set(side * 0.35, 0.3, 0.58);
            lowerFinger.rotation.x = 0.4;
            lowerFinger.name = 'lowerFinger' + (side > 0 ? 'Right' : 'Left');
            clawGroup.add(lowerFinger);

            // 钳子根部连接在蟹壳前方两侧
            clawGroup.position.set(side * 0.4, 0.25, 0.3);
            clawGroup.name = 'claw' + (side > 0 ? 'Right' : 'Left');
            crab.add(clawGroup);
        });

        // 腿（8条腿）- 从身体两侧向下方和外侧伸展
        for (let i = 0; i < 8; i++) {
            const side = i < 4 ? -1 : 1;
            const legIndex = i % 4;
            const legGroup = new THREE.Group();

            // 腿的第一段 - 从身体侧面伸出，向下倾斜
            const leg1Geometry = new THREE.CylinderGeometry(0.04, 0.05, 0.35, 6);
            const legMaterial = new THREE.MeshStandardMaterial({
                color: crabColor,
                roughness: 0.6
            });
            const leg1 = new THREE.Mesh(leg1Geometry, legMaterial);
            // 调整位置和旋转，让腿从身体侧面自然伸出
            leg1.position.set(side * 0.18, -0.1, 0.05);
            leg1.rotation.z = side * 0.6;  // 向外倾斜
            leg1.rotation.x = 0.3;  // 稍微向前
            legGroup.add(leg1);

            // 关节
            const jointGeometry = new THREE.SphereGeometry(0.045, 8, 8);
            const joint = new THREE.Mesh(jointGeometry, legMaterial);
            joint.position.set(side * 0.35, -0.22, 0.12);
            legGroup.add(joint);

            // 腿的第二段 - 继续向下向外
            const leg2Geometry = new THREE.CylinderGeometry(0.03, 0.04, 0.3, 6);
            const leg2 = new THREE.Mesh(leg2Geometry, legMaterial);
            leg2.position.set(side * 0.45, -0.35, 0.15);
            leg2.rotation.z = side * 0.4;
            leg2.rotation.x = -0.2;
            legGroup.add(leg2);

            // 脚尖 - 接触地面
            const tipGeometry = new THREE.ConeGeometry(0.025, 0.08, 6);
            const tip = new THREE.Mesh(tipGeometry, legMaterial);
            tip.position.set(side * 0.55, -0.48, 0.12);
            tip.rotation.z = side * 0.2;
            legGroup.add(tip);

            // 设置腿的位置 - 从蟹壳侧面连接
            // 前后分布：前面2条，中间2条，后面2条
            const zOffset = (legIndex - 1.5) * 0.35;
            legGroup.position.set(
                side * 0.45,
                0.3,
                zOffset
            );
            // 根据前后位置调整腿的朝向
            legGroup.rotation.y = (legIndex - 1.5) * 0.25;
            legGroup.name = 'leg' + i;
            
            crab.add(legGroup);
        }

        // 嘴巴
        const mouthGeometry = new THREE.BoxGeometry(0.12, 0.04, 0.04);
        const mouthMaterial = new THREE.MeshStandardMaterial({ color: 0x330000 });
        const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
        mouth.position.set(0, 0.28, 0.48);
        crab.add(mouth);

        // 缩放
        const scale = config.minScale + Math.random() * (config.maxScale - config.minScale);
        crab.scale.set(scale, scale, scale);

        // 初始位置（在鱼缸底部）
        crab.position.set(
            (Math.random() - 0.5) * (TANK.width - 3),
            0.5,
            (Math.random() - 0.5) * (TANK.depth - 3)
        );

        // 随机朝向
        crab.rotation.y = Math.random() * Math.PI * 2;

        // 移动属性
        crab.userData = {
            velocity: new THREE.Vector3(0, 0, 0),
            speed: 0.005 + Math.random() * 0.003,
            turnSpeed: 0.02 + Math.random() * 0.01,
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: 1 + Math.random(),
            state: 'idle',
            stateTimer: 0,
            targetRotation: crab.rotation.y,
            legPhase: Math.random() * Math.PI * 2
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
            x: (TANK.width - 2) / 2,
            z: (TANK.depth - 2) / 2
        };

        this.crabs.forEach(crab => {
            const data = crab.userData;
            data.stateTimer += 0.016;

            // 状态机
            if (data.state === 'idle' && data.stateTimer > 2 + Math.random() * 3) {
                data.state = 'walking';
                data.stateTimer = 0;
                data.targetRotation = Math.random() * Math.PI * 2;
                data.walkDuration = 1 + Math.random() * 2;
            } else if (data.state === 'walking' && data.stateTimer > data.walkDuration) {
                data.state = 'idle';
                data.stateTimer = 0;
                data.velocity.set(0, 0, 0);
            }

            // 行走状态
            if (data.state === 'walking') {
                // 转向目标方向
                let angleDiff = data.targetRotation - crab.rotation.y;
                while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
                while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
                
                if (Math.abs(angleDiff) > 0.1) {
                    crab.rotation.y += Math.sign(angleDiff) * data.turnSpeed;
                } else {
                    data.velocity.x = Math.sin(crab.rotation.y) * data.speed;
                    data.velocity.z = Math.cos(crab.rotation.y) * data.speed;
                }

                crab.position.add(data.velocity);

                // 边界检测
                if (Math.abs(crab.position.x) > bounds.x) {
                    crab.position.x = Math.sign(crab.position.x) * bounds.x;
                    data.targetRotation = Math.atan2(-crab.position.x, crab.position.z);
                }
                if (Math.abs(crab.position.z) > bounds.z) {
                    crab.position.z = Math.sign(crab.position.z) * bounds.z;
                    data.targetRotation = Math.atan2(crab.position.x, -crab.position.z);
                }

                // 腿部动画 - 行走时腿交替摆动
                data.legPhase += 0.15;
                crab.children.forEach(child => {
                    if (child.name && child.name.startsWith('leg')) {
                        const legIndex = parseInt(child.name.replace('leg', ''));
                        const side = legIndex < 4 ? -1 : 1;
                        const offset = (legIndex % 4) * 0.5;
                        
                        // 交替摆动腿
                        const swing = Math.sin(data.legPhase + offset) * 0.12;
                        child.rotation.y += side * swing * 0.1;
                    }
                });

                // 身体轻微晃动
                crab.position.y = 0.5 + Math.sin(data.legPhase * 2) * 0.015;
                crab.rotation.z = Math.sin(data.legPhase) * 0.02;

            } else {
                // 闲置状态 - 轻微呼吸动画
                data.wobble += data.wobbleSpeed * 0.016;
                crab.position.y = 0.5 + Math.sin(data.wobble) * 0.008;
                
                // 钳子偶尔开合
                const clawOpen = Math.sin(data.wobble * 0.5) * 0.15 + 0.1;
                crab.children.forEach(child => {
                    if (child.name && child.name.includes('Finger')) {
                        if (child.name.startsWith('upper')) {
                            child.rotation.x = -0.4 - clawOpen;
                        } else {
                            child.rotation.x = 0.4 + clawOpen;
                        }
                    }
                });
            }

            // 眼睛动画 - 偶尔转动
            if (Math.random() < 0.01) {
                crab.children.forEach(child => {
                    if (child.name && child.name.startsWith('eye')) {
                        child.rotation.y = (Math.random() - 0.5) * 0.5;
                        child.rotation.x = (Math.random() - 0.5) * 0.3;
                    }
                });
            }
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
