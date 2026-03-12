import * as THREE from 'three';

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

        const crabColor = new THREE.Color().setHSL(0.05 + Math.random() * 0.05, 0.8, 0.5);
        const shellColor = new THREE.Color().setHSL(0.04 + Math.random() * 0.04, 0.9, 0.4);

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

        [-1, 1].forEach(side => {
            const clawGroup = new THREE.Group();
            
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

            const jointGeometry = new THREE.SphereGeometry(0.06, 8, 8);
            const joint = new THREE.Mesh(jointGeometry, armMaterial);
            joint.position.set(side * 0.25, -0.05, 0.35);
            clawGroup.add(joint);

            const arm2Geometry = new THREE.CylinderGeometry(0.04, 0.05, 0.3, 8);
            const arm2 = new THREE.Mesh(arm2Geometry, armMaterial);
            arm2.position.set(side * 0.3, 0.1, 0.45);
            arm2.rotation.z = side * -0.3;
            arm2.rotation.x = -0.3;
            clawGroup.add(arm2);

            const palmGeometry = new THREE.SphereGeometry(0.12, 12, 10);
            palmGeometry.scale(1, 1.3, 0.7);
            const palm = new THREE.Mesh(palmGeometry, armMaterial);
            palm.position.set(side * 0.35, 0.25, 0.55);
            clawGroup.add(palm);

            const fingerGeometry = new THREE.ConeGeometry(0.05, 0.25, 8);
            
            const upperFinger = new THREE.Mesh(fingerGeometry, armMaterial);
            upperFinger.position.set(side * 0.35, 0.4, 0.6);
            upperFinger.rotation.x = -0.4;
            upperFinger.name = 'upperFinger' + (side > 0 ? 'Right' : 'Left');
            clawGroup.add(upperFinger);

            const lowerFinger = new THREE.Mesh(fingerGeometry, armMaterial);
            lowerFinger.position.set(side * 0.35, 0.3, 0.58);
            lowerFinger.rotation.x = 0.4;
            lowerFinger.name = 'lowerFinger' + (side > 0 ? 'Right' : 'Left');
            clawGroup.add(lowerFinger);

            clawGroup.position.set(side * 0.4, 0.25, 0.3);
            clawGroup.name = 'claw' + (side > 0 ? 'Right' : 'Left');
            crab.add(clawGroup);
        });

        for (let i = 0; i < 8; i++) {
            const side = i < 4 ? -1 : 1;
            const legIndex = i % 4;
            const legGroup = new THREE.Group();

            const leg1Geometry = new THREE.CylinderGeometry(0.04, 0.05, 0.35, 6);
            const legMaterial = new THREE.MeshStandardMaterial({
                color: crabColor,
                roughness: 0.6
            });
            const leg1 = new THREE.Mesh(leg1Geometry, legMaterial);
            leg1.position.set(side * 0.18, -0.1, 0.05);
            leg1.rotation.z = side * 0.6;
            leg1.rotation.x = 0.3;
            legGroup.add(leg1);

            const jointGeometry = new THREE.SphereGeometry(0.045, 8, 8);
            const joint = new THREE.Mesh(jointGeometry, legMaterial);
            joint.position.set(side * 0.35, -0.22, 0.12);
            legGroup.add(joint);

            const leg2Geometry = new THREE.CylinderGeometry(0.03, 0.04, 0.3, 6);
            const leg2 = new THREE.Mesh(leg2Geometry, legMaterial);
            leg2.position.set(side * 0.45, -0.35, 0.15);
            leg2.rotation.z = side * 0.4;
            leg2.rotation.x = -0.2;
            legGroup.add(leg2);

            const tipGeometry = new THREE.ConeGeometry(0.025, 0.08, 6);
            const tip = new THREE.Mesh(tipGeometry, legMaterial);
            tip.position.set(side * 0.55, -0.48, 0.12);
            tip.rotation.z = side * 0.2;
            legGroup.add(tip);

            const zOffset = (legIndex - 1.5) * 0.35;
            legGroup.position.set(
                side * 0.45,
                0.3,
                zOffset
            );
            legGroup.rotation.y = (legIndex - 1.5) * 0.25;
            legGroup.name = 'leg' + i;
            
            crab.add(legGroup);
        }

        const mouthGeometry = new THREE.BoxGeometry(0.12, 0.04, 0.04);
        const mouthMaterial = new THREE.MeshStandardMaterial({ color: 0x330000 });
        const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
        mouth.position.set(0, 0.28, 0.48);
        crab.add(mouth);

        const scale = config.minScale + Math.random() * (config.maxScale - config.minScale);
        crab.scale.set(scale, scale, scale);

        crab.position.set(
            (Math.random() - 0.5) * (TANK.width - 3),
            0.5,
            (Math.random() - 0.5) * (TANK.depth - 3)
        );

        crab.rotation.y = Math.random() * Math.PI * 2;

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

    update: function(time, tankSize) {
        const TANK = tankSize;
        const bounds = {
            x: (TANK.width - 2) / 2,
            z: (TANK.depth - 2) / 2
        };

        this.crabs.forEach(crab => {
            const data = crab.userData;
            data.stateTimer += 0.016;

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

            if (data.state === 'walking') {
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

                if (Math.abs(crab.position.x) > bounds.x) {
                    crab.position.x = Math.sign(crab.position.x) * bounds.x;
                    data.targetRotation = Math.atan2(-crab.position.x, crab.position.z);
                }
                if (Math.abs(crab.position.z) > bounds.z) {
                    crab.position.z = Math.sign(crab.position.z) * bounds.z;
                    data.targetRotation = Math.atan2(crab.position.x, -crab.position.z);
                }

                data.legPhase += 0.15;
                crab.children.forEach(child => {
                    if (child.name && child.name.startsWith('leg')) {
                        const legIndex = parseInt(child.name.replace('leg', ''));
                        const side = legIndex < 4 ? -1 : 1;
                        const offset = (legIndex % 4) * 0.5;
                        
                        const swing = Math.sin(data.legPhase + offset) * 0.12;
                        child.rotation.y += side * swing * 0.1;
                    }
                });

                crab.position.y = 0.5 + Math.sin(data.legPhase * 2) * 0.015;
                crab.rotation.z = Math.sin(data.legPhase) * 0.02;

            } else {
                data.wobble += data.wobbleSpeed * 0.016;
                crab.position.y = 0.5 + Math.sin(data.wobble) * 0.008;
                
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

    getCount: function() {
        return this.crabs.length;
    }
};

export default CrabSystem;
