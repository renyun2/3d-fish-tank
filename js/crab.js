// 螃蟹模块
// ====================================

const CrabSystem = {
    crabs: [],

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

        const crabColor = new THREE.Color().setHSL(0.05 + Math.random() * 0.05, 0.7, 0.4);
        const shellColor = new THREE.Color().setHSL(0.05, 0.6, 0.35);

        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: crabColor,
            roughness: 0.6,
            metalness: 0.1
        });

        const shellMaterial = new THREE.MeshStandardMaterial({
            color: shellColor,
            roughness: 0.5,
            metalness: 0.2
        });

        const bodyGeometry = new THREE.SphereGeometry(0.4, 16, 12);
        bodyGeometry.scale(1.3, 0.6, 1);
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0.15;
        crab.add(body);

        const shellGeometry = new THREE.SphereGeometry(0.35, 16, 12);
        shellGeometry.scale(1.2, 0.5, 0.9);
        const shell = new THREE.Mesh(shellGeometry, shellMaterial);
        shell.position.y = 0.25;
        crab.add(shell);

        const eyeGeometry = new THREE.SphereGeometry(0.05, 8, 8);
        const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const eyeStalkGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8);
        const eyeStalkMaterial = new THREE.MeshStandardMaterial({ color: crabColor });

        [-1, 1].forEach(function(side) {
            const eyeStalk = new THREE.Mesh(eyeStalkGeometry, eyeStalkMaterial);
            eyeStalk.position.set(side * 0.2, 0.35, 0.25);
            crab.add(eyeStalk);

            const eye = new THREE.Mesh(eyeGeometry, eyeMaterial);
            eye.position.set(side * 0.2, 0.42, 0.28);
            crab.add(eye);
        });

        [-1, 1].forEach(function(side) {
            const claw = new THREE.Group();
            
            const armGeometry = new THREE.CylinderGeometry(0.06, 0.08, 0.3, 8);
            const arm = new THREE.Mesh(armGeometry, bodyMaterial);
            arm.rotation.z = side * Math.PI / 4;
            arm.position.set(side * 0.15, 0.1, 0);
            claw.add(arm);

            const pincerGeometry = new THREE.SphereGeometry(0.1, 8, 8);
            pincerGeometry.scale(1.5, 1, 0.8);
            
            const upperPincer = new THREE.Mesh(pincerGeometry, bodyMaterial);
            upperPincer.position.set(side * 0.35, 0.2, 0);
            upperPincer.name = 'upperPincer';
            claw.add(upperPincer);

            const lowerPincer = new THREE.Mesh(pincerGeometry, bodyMaterial);
            lowerPincer.position.set(side * 0.35, 0.1, 0);
            lowerPincer.name = 'lowerPincer';
            claw.add(lowerPincer);

            claw.position.set(side * 0.5, 0.1, 0.2);
            claw.name = 'claw_' + side;
            crab.add(claw);
        });

        const legMaterial = new THREE.MeshStandardMaterial({
            color: crabColor,
            roughness: 0.7
        });

        for (let i = 0; i < 4; i++) {
            [-1, 1].forEach(function(side) {
                const leg = new THREE.Group();
                
                const upperLegGeometry = new THREE.CylinderGeometry(0.025, 0.03, 0.25, 6);
                const upperLeg = new THREE.Mesh(upperLegGeometry, legMaterial);
                upperLeg.rotation.z = side * Math.PI / 3;
                upperLeg.position.set(side * 0.12, 0, 0);
                leg.add(upperLeg);

                const lowerLegGeometry = new THREE.CylinderGeometry(0.02, 0.025, 0.2, 6);
                const lowerLeg = new THREE.Mesh(lowerLegGeometry, legMaterial);
                lowerLeg.rotation.z = side * Math.PI / 6;
                lowerLeg.position.set(side * 0.22, -0.08, 0);
                leg.add(lowerLeg);

                const zOffset = 0.15 - i * 0.12;
                leg.position.set(side * 0.35, 0.05, zOffset);
                leg.rotation.y = side * (Math.PI / 6 - i * 0.1);
                leg.name = 'leg_' + side + '_' + i;
                crab.add(leg);
            });
        }

        const scale = config.minScale + Math.random() * (config.maxScale - config.minScale);
        crab.scale.set(scale, scale, scale);

        crab.position.set(
            (Math.random() - 0.5) * (TANK.width - 3),
            0.3,
            (Math.random() - 0.5) * (TANK.depth - 3)
        );

        crab.rotation.y = Math.random() * Math.PI * 2;

        crab.userData = {
            velocity: new THREE.Vector3(
                (Math.random() - 0.5) * 0.008,
                0,
                (Math.random() - 0.5) * 0.008
            ),
            speed: 0.005 + Math.random() * 0.005,
            turnSpeed: 0.015 + Math.random() * 0.01,
            walkPhase: Math.random() * Math.PI * 2,
            walkSpeed: 3 + Math.random() * 2,
            clawPhase: Math.random() * Math.PI * 2,
            isMoving: true,
            pauseTimer: 0,
            pauseDuration: 0
        };

        scene.add(crab);
        this.crabs.push(crab);

        return crab;
    },

    update: function(time, tankSize) {
        const TANK = tankSize;
        const bounds = {
            x: (TANK.width - 2) / 2,
            z: (TANK.depth - 2) / 2
        };

        const self = this;
        this.crabs.forEach(function(crab) {
            const data = crab.userData;

            if (data.pauseTimer > 0) {
                data.pauseTimer -= 0.016;
                self._animateClaws(crab, time, false);
                return;
            }

            if (Math.random() < 0.003) {
                data.isMoving = false;
                data.pauseDuration = 1 + Math.random() * 2;
                data.pauseTimer = data.pauseDuration;
                return;
            }

            if (Math.random() < 0.01) {
                data.velocity.x += (Math.random() - 0.5) * 0.005;
                data.velocity.z += (Math.random() - 0.5) * 0.005;
            }

            data.velocity.clampLength(0, data.speed);

            crab.position.add(data.velocity);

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

            if (data.velocity.length() > 0.001) {
                const targetAngle = Math.atan2(data.velocity.x, data.velocity.z);
                let angleDiff = targetAngle - crab.rotation.y;
                while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
                while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
                crab.rotation.y += angleDiff * data.turnSpeed;
            }

            self._animateLegs(crab, time);
            self._animateClaws(crab, time, true);
        });
    },

    _animateLegs: function(crab, time) {
        const data = crab.userData;
        data.walkPhase += data.walkSpeed * 0.016;

        crab.children.forEach(function(child) {
            if (child.name && child.name.startsWith('leg_')) {
                const parts = child.name.split('_');
                const side = parseInt(parts[1]);
                const index = parseInt(parts[2]);
                
                const phase = data.walkPhase + index * 0.5 + (side === 1 ? Math.PI : 0);
                const liftAmount = Math.sin(phase) * 0.15;
                const swingAmount = Math.cos(phase) * 0.1;
                
                child.position.y = 0.05 + Math.max(0, liftAmount);
                child.rotation.x = swingAmount * side;
            }
        });
    },

    _animateClaws: function(crab, time, isMoving) {
        const data = crab.userData;
        data.clawPhase += 0.05;

        crab.children.forEach(function(child) {
            if (child.name && child.name.startsWith('claw_')) {
                const side = parseInt(child.name.split('_')[1]);
                
                if (isMoving) {
                    child.children.forEach(function(part) {
                        if (part.name === 'upperPincer') {
                            part.rotation.x = Math.sin(data.clawPhase * 2) * 0.1;
                        }
                        if (part.name === 'lowerPincer') {
                            part.rotation.x = -Math.sin(data.clawPhase * 2) * 0.1;
                        }
                    });
                } else {
                    child.children.forEach(function(part) {
                        if (part.name === 'upperPincer') {
                            part.rotation.x = Math.sin(data.clawPhase) * 0.3;
                        }
                        if (part.name === 'lowerPincer') {
                            part.rotation.x = -Math.sin(data.clawPhase) * 0.3;
                        }
                    });
                }
            }
        });
    },

    getCount: function() {
        return this.crabs.length;
    }
};

window.CrabSystem = CrabSystem;
