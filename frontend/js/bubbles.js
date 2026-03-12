// 气泡系统模块
// ====================================

const BubbleSystem = {
    bubbles: [],
    enabled: true,

    /**
     * 创建一个气泡
     * @param {THREE.Scene} scene - Three.js 场景对象
     * @param {Object} tankSize - 鱼缸尺寸
     */
    createBubble: function(scene, tankSize) {
        if (!this.enabled || !scene || !tankSize) return;

        const TANK = tankSize;

        const geometry = new THREE.SphereGeometry(0.03 + Math.random() * 0.05, 8, 8);
        const material = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.4,
            roughness: 0,
            metalness: 0
        });

        const bubble = new THREE.Mesh(geometry, material);
        bubble.position.set(
            (Math.random() - 0.5) * (TANK.width - 2),
            0.5,
            (Math.random() - 0.5) * (TANK.depth - 2)
        );

        bubble.userData = {
            speed: 0.02 + Math.random() * 0.03,
            wobbleX: Math.random() * Math.PI * 2,
            wobbleZ: Math.random() * Math.PI * 2
        };

        scene.add(bubble);
        this.bubbles.push(bubble);
    },

    /**
     * 更新所有气泡
     * @param {THREE.Scene} scene - Three.js 场景对象
     * @param {Object} tankSize - 鱼缸尺寸
     * @param {number} spawnRate - 生成概率
     */
    update: function(scene, tankSize, spawnRate) {
        const TANK = tankSize;
        spawnRate = spawnRate || 0.05;

        for (let i = this.bubbles.length - 1; i >= 0; i--) {
            const bubble = this.bubbles[i];
            const data = bubble.userData;

            bubble.position.y += data.speed;
            data.wobbleX += 0.1;
            data.wobbleZ += 0.08;
            bubble.position.x += Math.sin(data.wobbleX) * 0.005;
            bubble.position.z += Math.sin(data.wobbleZ) * 0.005;

            // 到达水面后消失
            if (bubble.position.y > TANK.height - 0.5) {
                scene.remove(bubble);
                this.bubbles.splice(i, 1);
            }
        }

        // 随机生成新气泡
        if (this.enabled && Math.random() < spawnRate) {
            this.createBubble(scene, tankSize);
        }
    },

    /**
     * 开关气泡
     * @param {boolean} enabled
     */
    setEnabled: function(enabled) {
        this.enabled = enabled;
    },

    /**
     * 获取气泡状态
     * @returns {boolean}
     */
    isEnabled: function() {
        return this.enabled;
    }
};

window.BubbleSystem = BubbleSystem;
