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

        // 螃蟹颜色 - 红棕色系
        const crabColor = new THREE.Color(0x8B4513); // 棕红色
        const clawColor = new THREE.Color(0xA0522D); // 稍浅的棕色
        const legColor = new THREE.Color(0xCD853F); // 浅棕色

        // 螃蟹身体
        const bodyGeometry = new THREE.SphereGeometry(0.25, 12, 8);
        bodyGeometry.scale(1.8, 0.6, 1.2); // 扁椭圆形身体
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: crabColor,
            roughness: 0.4,
            metalness: 0.1
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        crab.add(body);

        // 螃蟹壳纹理 - 添加一些细节
        const shellGeometry = new THREE.SphereGeometry(0.23, 10, 6);
        shellGeometry.scale(1.7, 0.5, 1.1);
        const shellMaterial = new THREE.MeshStandardMaterial({
            color: 0x995533,
            roughness: 0.5,
            metalness: 0.1
        });
        const shell = new THREE.Mesh(shellGeometry, shellMaterial);
        shell.position.y = 0.05;
        crab.add(shell);

        // 眼睛
        const eyeStalkGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8);
        const eyeGeometry = new THREE.SphereGeometry(0.04, 8, 8);
        const eyeWhiteMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const eyeBlackMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });

        [-1, 1].forEach(side => {
            // 眼柄
            const eyeStalk = new THREE.Mesh(eyeStalkGeometry, bodyMaterial);
            eyeStalk.position.set(side * 0.15, 0.1, 0.2);
            eyeStalk.rotation.x = Math.PI / 6;
            crab.add(eyeStalk);

            // 眼睛
            const eye = new THREE.Mesh(eyeGeometry, eyeWhiteMaterial);
            eye.position.set(side * 0.16, 0.15, 0.22);
            crab.add(eye);

            // 瞳孔
            const pupilGeometry = new THREE.SphereGeometry(0.02, 6, 6);
            const pupil = new THREE.Mesh(pupilGeometry, eyeBlackMaterial);
            pupil.position.set(side * 0.17, 0.16, 0.25);
            crab.add(pupil);
        });

        // 大钳子
        const clawMaterial = new THREE.MeshStandardMaterial({
            color: clawColor,
            roughness: 0.4,
            metalness: 0.1
        });

        [-1, 1].forEach(side => {
            const claw = new THREE.Group();
            
            // 钳子手臂
            const armGeometry = new THREE.CylinderGeometry(0.04, 0.05, 0.15, 8);
            const arm = new THREE.Mesh(armGeometry, clawMaterial);
            arm.rotation.z = side * 0.5;
            claw.add(arm);

            // 钳子部分
            const clawBaseGeometry = new THREE.SphereGeometry(0.08, 8, 6);
            const clawBase = new THREE.Mesh(clawBaseGeometry, clawMaterial);
            clawBase.position.set(side * 0.1, 0.08, 0);
            claw.add(clawBase);

            // 钳子开口
            const clawTipGeometry = new THREE.BoxGeometry(0.06, 0.04, 0.1);
            const clawTip1 = new THREE.Mesh(clawTipGeometry, clawMaterial);
            clawTip1.position.set(side * 0.15, 0.1, 0.03);
            clawTip1.rotation.y = side * 0.3;
            claw.add(clawTip1);

            const clawTip2 = new THREE.Mesh(clawTipGeometry, clawMaterial);
            clawTip2.position.set(side * 0.15, 0.1, -0.03);
            clawTip2.rotation.y = side * 0.3;
            claw.add(clawTip2);

            claw.position.set(side * 0.3, 0, 0.1);
            claw.name = 'claw_' + side;
            crab.add(claw);
        });

        // 小步足（8条腿）
        const legMaterial = new THREE.MeshStandardMaterial({
            color: legColor,
            roughness: 0.5,
            metalness: 0.1
        });

        for (let i = 0; i < 4; i++) {
            [-1, 1].forEach(side => {
                const leg = new THREE.Group();
                
                // 腿的上半部分
                const upperLegGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.12, 6);
                const upperLeg = new THREE.Mesh(upperLegGeometry, legMaterial);
                upperLeg.rotation.x = Math.PI / 3;
                upperLeg.rotation.z = side * (0.3 + i * 0.1);
                leg.add(upperLeg);

                // 腿的下半部分
                const lowerLegGeometry = new THREE.CylinderGeometry(0.015, 0.015, 0.1, 6);
                const lowerLeg = new THREE.Mesh(lowerLegGeometry, legMaterial);
                lowerLeg.position.set(0, -0.08, 0.05);
                lowerLeg.rotation.x = Math.PI / 2;
                leg.add(lowerLeg);

                leg.position.set(
                    side * (0.2 + i * 0.08), 
                    -0.1, 
                    -0.1 + i * 0.05
                );
                leg.name = 'leg_' + side + '_' + i;
                crab.add(leg);
            });
        }

        // 螃蟹的缩放
        const scale = config.minScale + Math.random() * (config.maxScale - config.minScale);
        crab.scale.set(scale, scale, scale);

        // 初始位置 - 螃蟹主要在底部活动
        crab.position.set(
            (Math.random() - 0.5) * (TANK.width - 2),
            0.5, // 靠近底部（Y=0是鱼缸最底部）
            (Math.random() - 0.5) * (TANK.depth - 2)
        );

        // 随机朝向
        crab.rotation.y = Math.random() * Math.PI * 2;

        // 移动属性 - 螃蟹横向移动，速度较慢
        crab.userData = {
            velocity: new THREE.Vector3(
                (Math.random() - 0.5) * 0.01,
                0, // 螃蟹基本不上下移动
                (Math.random() - 0.5) * 0.01
            ),
            speed: 0.004 + Math.random() * 0.004, // 降低最大速度
            turnSpeed: 0.02,
            walkPhase: Math.random() * Math.PI * 2,
            walkSpeed: 2 + Math.random() * 1.5, // 降低行走动画速度
            isResting: Math.random() > 0.5, // 初始随机是否在休息
            restTimer: Math.random() * 100, // 休息计时器
            restDuration: 60 + Math.random() * 120, // 休息持续时间（帧）
            walkDuration: 80 + Math.random() * 160 // 行走持续时间（帧）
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
            y: 0.5, // 螃蟹保持在底部（Y=0是鱼缸最底部）
            z: (TANK.depth - 1) / 2
        };

        this.crabs.forEach(crab => {
            const data = crab.userData;
            
            // 更新休息计时器
            data.restTimer++;
            
            // 状态切换逻辑
            if (data.isResting) {
                // 休息状态：检查是否应该开始行走
                if (data.restTimer >= data.restDuration) {
                    data.isResting = false;
                    data.restTimer = 0;
                    // 随机选择新的行走方向
                    data.velocity.set(
                        (Math.random() - 0.5) * 0.01,
                        0,
                        (Math.random() - 0.5) * 0.01
                    );
                    // 随机下一次休息时间
                    data.walkDuration = 80 + Math.random() * 160;
                }
                
                // 休息时不移动
                data.velocity.set(0, 0, 0);
                
                // 休息时只更新呼吸浮动，不更新行走相位
            } else {
                // 行走状态：检查是否应该休息
                if (data.restTimer >= data.walkDuration) {
                    data.isResting = true;
                    data.restTimer = 0;
                    // 随机下一次行走时间
                    data.restDuration = 60 + Math.random() * 120;
                }
                
                // 更新位置
                crab.position.add(data.velocity);
                
                // 更新行走相位
                data.walkPhase += data.walkSpeed * 0.016;

                // 边界检测与转向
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

                // 随机改变方向（降低频率）
                if (Math.random() < 0.003) {
                    data.velocity.x += (Math.random() - 0.5) * 0.005;
                    data.velocity.z += (Math.random() - 0.5) * 0.005;
                }

                // 限制速度
                data.velocity.clampLength(0, data.speed);

                // 朝向移动方向（螃蟹横向移动，所以需要调整朝向）
                if (data.velocity.length() > 0.001) {
                    const targetAngle = Math.atan2(data.velocity.x, data.velocity.z);
                    let angleDiff = targetAngle - crab.rotation.y;
                    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
                    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
                    crab.rotation.y += angleDiff * data.turnSpeed;
                }
            }
            
            // 强制保持在底部，防止上下移动
            crab.position.y = bounds.y;

            // 螃蟹动画 - 腿和钳子的动作
            crab.children.forEach(child => {
                if (data.isResting) {
                    // 休息时：钳子慢慢开合，腿部保持静止
                    if (child.name === 'claw_1' || child.name === 'claw_-1') {
                        const side = child.name.includes('-1') ? -1 : 1;
                        // 休息时钳子缓慢微动
                        child.rotation.z = side * (0.5 + Math.sin(time * 1 + side) * 0.05);
                    }
                    // 休息时腿部保持不动
                } else {
                    // 行走时：正常的钳子和腿部动画
                    if (child.name === 'claw_1' || child.name === 'claw_-1') {
                        const side = child.name.includes('-1') ? -1 : 1;
                        child.rotation.z = side * (0.5 + Math.sin(data.walkPhase * 2 + side * 0.5) * 0.2);
                    }
                    
                    if (child.name.startsWith('leg_')) {
                        const parts = child.name.split('_');
                        const side = parseInt(parts[1]);
                        const index = parseInt(parts[2]);
                        const phaseOffset = index * 0.5 + side * 0.25;
                        child.rotation.z = side * (0.3 + Math.sin(data.walkPhase + phaseOffset) * 0.15);
                    }
                }
            });

            // 轻微的上下浮动模拟呼吸（无论休息还是行走都有）
            crab.position.y = bounds.y + Math.sin(time * 2) * 0.02;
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
