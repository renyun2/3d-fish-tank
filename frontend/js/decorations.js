// 装饰物模块
// ====================================

const DecorationSystem = {
    /**
     * 创建所有装饰物
     * @param {THREE.Scene} scene - Three.js 场景对象
     */
    createAll: function(scene) {
        if (!scene) {
            console.error('[DecorationSystem] 场景对象不能为空');
            return;
        }

        // 水草
        this.createSeaweed(scene, -4, 0);
        this.createSeaweed(scene, -2, -2);
        this.createSeaweed(scene, 3, 1);
        this.createSeaweed(scene, 4, -2);

        // 石头
        this.createRock(scene, -3, -1, 0.8);
        this.createRock(scene, 2, 2, 0.6);
        this.createRock(scene, 4, -1, 1);
        this.createRock(scene, -1, 3, 0.5);

        // 珊瑚
        this.createCoral(scene, 0, 0);
        this.createCoral(scene, -2, 2);

        // 贝壳
        this.createShell(scene, 1, -2);
        this.createShell(scene, -4, 1);

        // 宝箱
        this.createTreasureChest(scene, 3, 0);

        console.log('[DecorationSystem] 装饰物创建完成');
    },

    /**
     * 创建水草
     */
    createSeaweed: function(scene, x, z) {
        const group = new THREE.Group();
        const segments = 8;
        const height = 2 + Math.random() * 2;

        for (let i = 0; i < 3; i++) {
            const curve = new THREE.CatmullRomCurve3([]);
            const offsetX = (Math.random() - 0.5) * 0.5;
            const offsetZ = (Math.random() - 0.5) * 0.5;

            for (let j = 0; j <= segments; j++) {
                curve.points.push(new THREE.Vector3(
                    offsetX + Math.sin(j * 0.5) * 0.2,
                    j * (height / segments),
                    offsetZ + Math.cos(j * 0.5) * 0.1
                ));
            }

            const geometry = new THREE.TubeGeometry(curve, 20, 0.05, 8, false);
            const material = new THREE.MeshStandardMaterial({
                color: new THREE.Color().setHSL(0.3 + Math.random() * 0.1, 0.7, 0.4),
                roughness: 0.8
            });

            const seaweed = new THREE.Mesh(geometry, material);
            seaweed.userData = {
                originalPoints: curve.points.map(p => p.clone()),
                offset: Math.random() * Math.PI * 2,
                speed: 0.5 + Math.random() * 0.5
            };
            group.add(seaweed);
        }

        group.position.set(x, 0.3, z);
        group.name = 'seaweed';
        scene.add(group);
    },

    /**
     * 创建石头
     */
    createRock: function(scene, x, z, scale) {
        const geometry = new THREE.DodecahedronGeometry(scale, 1);
        
        const positions = geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            positions.setY(i, positions.getY(i) * 0.6);
            positions.setX(i, positions.getX(i) * (0.8 + Math.random() * 0.4));
            positions.setZ(i, positions.getZ(i) * (0.8 + Math.random() * 0.4));
        }
        geometry.computeVertexNormals();

        const material = new THREE.MeshStandardMaterial({
            color: 0x696969,
            roughness: 0.9,
            metalness: 0.1
        });

        const rock = new THREE.Mesh(geometry, material);
        rock.position.set(x, 0.3 + scale * 0.3, z);
        rock.rotation.y = Math.random() * Math.PI;
        rock.castShadow = true;
        rock.receiveShadow = true;
        scene.add(rock);
    },

    /**
     * 创建珊瑚
     */
    createCoral: function(scene, x, z) {
        const group = new THREE.Group();
        const branches = 5 + Math.floor(Math.random() * 5);

        for (let i = 0; i < branches; i++) {
            const height = 0.5 + Math.random() * 1;
            const geometry = new THREE.ConeGeometry(0.1, height, 6);
            const material = new THREE.MeshStandardMaterial({
                color: new THREE.Color().setHSL(Math.random() * 0.1 + 0.95, 0.8, 0.5),
                roughness: 0.7
            });

            const branch = new THREE.Mesh(geometry, material);
            branch.position.set(
                (Math.random() - 0.5) * 0.8,
                height / 2,
                (Math.random() - 0.5) * 0.8
            );
            branch.rotation.set(
                (Math.random() - 0.5) * 0.3,
                Math.random() * Math.PI,
                (Math.random() - 0.5) * 0.3
            );
            group.add(branch);
        }

        group.position.set(x, 0.3, z);
        scene.add(group);
    },

    /**
     * 创建贝壳
     */
    createShell: function(scene, x, z) {
        const geometry = new THREE.SphereGeometry(0.3, 16, 8, 0, Math.PI);
        const material = new THREE.MeshStandardMaterial({
            color: 0xffc0cb,
            roughness: 0.3,
            metalness: 0.5
        });

        const shell = new THREE.Mesh(geometry, material);
        shell.position.set(x, 0.4, z);
        shell.rotation.x = Math.PI / 2;
        shell.rotation.z = Math.random() * Math.PI;
        scene.add(shell);
    },

    /**
     * 创建宝箱
     */
    createTreasureChest: function(scene, x, z) {
        const group = new THREE.Group();

        const boxGeometry = new THREE.BoxGeometry(0.8, 0.5, 0.5);
        const boxMaterial = new THREE.MeshStandardMaterial({
            color: 0x8b4513,
            roughness: 0.8
        });
        const box = new THREE.Mesh(boxGeometry, boxMaterial);
        box.position.y = 0.25;
        group.add(box);

        const lidGeometry = new THREE.BoxGeometry(0.8, 0.1, 0.5);
        const lid = new THREE.Mesh(lidGeometry, boxMaterial);
        lid.position.set(0, 0.55, -0.2);
        lid.rotation.x = -0.3;
        group.add(lid);

        const goldMaterial = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            metalness: 0.9,
            roughness: 0.1
        });

        const lockGeometry = new THREE.BoxGeometry(0.15, 0.15, 0.05);
        const lock = new THREE.Mesh(lockGeometry, goldMaterial);
        lock.position.set(0, 0.35, 0.26);
        group.add(lock);

        for (let i = 0; i < 5; i++) {
            const coinGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16);
            const coin = new THREE.Mesh(coinGeometry, goldMaterial);
            coin.position.set(
                (Math.random() - 0.5) * 0.4,
                0.5 + Math.random() * 0.1,
                (Math.random() - 0.5) * 0.2
            );
            coin.rotation.x = Math.random() * Math.PI / 4;
            group.add(coin);
        }

        group.position.set(x, 0.3, z);
        scene.add(group);
    }
};

window.DecorationSystem = DecorationSystem;
