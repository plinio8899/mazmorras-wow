import * as THREE from 'three';

export function createPlayer() {
    const group = new THREE.Group();

    const bodyGeo = new THREE.CapsuleGeometry(0.4, 1, 8, 16);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.8 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 1;
    body.castShadow = true;
    group.add(body);

    const headGeo = new THREE.SphereGeometry(0.35, 16, 16);
    const headMat = new THREE.MeshStandardMaterial({ color: 0xdeb887, roughness: 0.6 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 2;
    head.castShadow = true;
    group.add(head);

    const visorGeo = new THREE.BoxGeometry(0.5, 0.15, 0.3);
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.5 });
    const visor = new THREE.Mesh(visorGeo, visorMat);
    visor.position.set(0, 2, 0.25);
    group.add(visor);

    const weaponGeo = new THREE.BoxGeometry(0.1, 0.1, 0.8);
    const weaponMat = new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.7 });
    const weapon = new THREE.Mesh(weaponGeo, weaponMat);
    weapon.position.set(0.6, 1.2, 0.3);
    weapon.rotation.x = Math.PI / 4;
    group.add(weapon);

    group.position.set(0, 0, 0);

    return {
        mesh: group,
        isMoving: false,
        animatingAttack: false
    };
}

export function updatePlayer(player, delta) {
    if (!player.mesh) return;

    const time = performance.now() * 0.005;
    const weapon = player.mesh.children[3];
    if (weapon) {
        if (player.animatingAttack) {
            weapon.rotation.x = Math.PI / 4 - Math.sin(time * 10) * 0.5;
        } else if (player.isMoving) {
            weapon.rotation.x = Math.PI / 4 + Math.sin(time) * 0.3;
        } else {
            weapon.rotation.x = Math.PI / 4;
        }
    }
}

export function getPlayerMesh() {
    return null;
}