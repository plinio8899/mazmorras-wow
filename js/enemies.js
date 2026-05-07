import * as THREE from 'three';

const enemyTypes = {
    goblin: { hp: 30, speed: 3, damage: 5, defense: 2, color: 0x2e8b57, size: 0.8 },
    skeleton: { hp: 40, speed: 2.5, damage: 8, defense: 3, color: 0xd3d3d3, size: 1 },
    orc: { hp: 60, speed: 2, damage: 12, defense: 5, color: 0x556b2f, size: 1.2 }
};

export function createEnemy(position) {
    const type = Object.keys(enemyTypes)[Math.floor(Math.random() * Object.keys(enemyTypes).length)];
    const enemyData = enemyTypes[type];

    const group = new THREE.Group();

    const bodyGeo = new THREE.CapsuleGeometry(0.4 * enemyData.size, 0.8 * enemyData.size, 8, 16);
    const bodyMat = new THREE.MeshStandardMaterial({ color: enemyData.color, roughness: 0.7 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.8 * enemyData.size + 0.4;
    body.castShadow = true;
    group.add(body);

    const headGeo = new THREE.SphereGeometry(0.3 * enemyData.size, 8, 8);
    const headMat = new THREE.MeshStandardMaterial({ color: enemyData.color, roughness: 0.7 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 1.6 * enemyData.size;
    group.add(head);

    const weaponGeo = new THREE.BoxGeometry(0.1, 0.1, 0.6);
    const weaponMat = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.6 });
    const weapon = new THREE.Mesh(weaponGeo, weaponMat);
    weapon.position.set(0.5 * enemyData.size, 1 * enemyData.size, 0.3);
    group.add(weapon);

    group.position.set(position.x, 0, position.z);

    return {
        mesh: group,
        hp: enemyData.hp,
        maxHp: enemyData.hp,
        speed: enemyData.speed,
        damage: enemyData.damage,
        defense: enemyData.defense,
        name: type.charAt(0).toUpperCase() + type.slice(1),
        isBoss: false,
        lastAttack: 0,
        weapon: weapon
    };
}

export function createBoss(position) {
    const group = new THREE.Group();

    const scale = 2;

    const bodyGeo = new THREE.CapsuleGeometry(0.5 * scale, 1.2 * scale, 8, 16);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x4a0000, roughness: 0.5 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 1.2 * scale + 0.6;
    body.castShadow = true;
    group.add(body);

    const headGeo = new THREE.DodecahedronGeometry(0.5 * scale);
    const headMat = new THREE.MeshStandardMaterial({ color: 0x8b0000, roughness: 0.3, metalness: 0.3 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 2.5 * scale;
    head.castShadow = true;
    group.add(head);

    const eyeGeo = new THREE.SphereGeometry(0.15 * scale, 8, 8);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 0.5 });

    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.2 * scale, 2.6 * scale, 0.35 * scale);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.2 * scale, 2.6 * scale, 0.35 * scale);
    group.add(rightEye);

    const weaponGeo = new THREE.BoxGeometry(0.3, 0.3, 1.5);
    const weaponMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8 });
    const weapon = new THREE.Mesh(weaponGeo, weaponMat);
    weapon.position.set(0.8 * scale, 1.5 * scale, 0.5);
    weapon.rotation.x = Math.PI / 4;
    group.add(weapon);

    const hornGeo = new THREE.ConeGeometry(0.1, 0.5, 6);
    const hornMat = new THREE.MeshStandardMaterial({ color: 0x333333 });

    const leftHorn = new THREE.Mesh(hornGeo, hornMat);
    leftHorn.position.set(-0.3 * scale, 3 * scale, 0);
    leftHorn.rotation.z = -0.3;
    group.add(leftHorn);

    const rightHorn = new THREE.Mesh(hornGeo, hornMat);
    rightHorn.position.set(0.3 * scale, 3 * scale, 0);
    rightHorn.rotation.z = 0.3;
    group.add(rightHorn);

    const light = new THREE.PointLight(0xff0000, 1, 10);
    light.position.set(0, 3, 0);
    group.add(light);

    group.position.set(position.x, 0, position.z);

    return {
        mesh: group,
        hp: 150,
        maxHp: 150,
        speed: 1.5,
        damage: 20,
        defense: 8,
        name: 'Dungeon Lord',
        isBoss: true,
        lastAttack: 0,
        weapon: weapon,
        phase: 1
    };
}

export function updateEnemies(enemies, playerMesh, delta, playerStats, onPlayerHit) {
    if (!playerMesh) return;

    const playerPos = playerMesh.position;
    const now = performance.now();

    enemies.forEach(enemy => {
        if (!enemy.mesh || enemy.hp <= 0) return;

        const dist = enemy.mesh.position.distanceTo(playerPos);

        if (dist < 1.5) {
            if (now - enemy.lastAttack > 1000) {
                const damage = Math.max(1, enemy.damage - playerStats.defense);
                playerStats.hp -= damage;
                enemy.lastAttack = now;

                if (enemy.weapon) {
                    enemy.weapon.rotation.x = -Math.PI / 4;
                    setTimeout(() => { enemy.weapon.rotation.x = Math.PI / 4; }, 200);
                }
            }
        } else if (dist < 15) {
            const direction = playerPos.clone().sub(enemy.mesh.position);
            direction.y = 0;
            direction.normalize();

            enemy.mesh.position.add(direction.multiplyScalar(enemy.speed * delta));
            enemy.mesh.lookAt(playerPos.x, enemy.mesh.position.y, playerPos.z);

            if (enemy.isBoss && enemy.hp < enemy.maxHp * 0.5 && enemy.phase === 1) {
                enemy.phase = 2;
                enemy.speed *= 1.3;
                showBossPhase(enemy);
            }
        }

        if (enemy.isBoss && enemy.phase === 2) {
            const time = performance.now() * 0.003;
            enemy.mesh.children[0].rotation.y = Math.sin(time) * 0.2;
        }
    });
}

function showBossPhase(enemy) {
    const notification = document.getElementById('notification');
    const text = document.getElementById('notification-text');
    text.textContent = `${enemy.name} enters ENRAGE mode!`;
    notification.classList.remove('hidden');
    setTimeout(() => notification.classList.add('hidden'), 3000);
}

export function getEnemies() {
    return [];
}

export function checkCombatCollision(player, enemy) {
    return false;
}