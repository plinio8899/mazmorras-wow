import * as THREE from 'three';

let dungeonObjects = [];
let enemySpawnPoints = [];
let chests = [];

export function generateDungeon(scene) {
    dungeonObjects = [];
    enemySpawnPoints = [];
    chests = [];

    const fieldSize = 120;

    const floorGeo = new THREE.PlaneGeometry(fieldSize, fieldSize, 20, 20);
    const floorMat = new THREE.MeshStandardMaterial({
        color: 0x4a8f4a,
        roughness: 0.9
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(20, 0, -40);
    floor.receiveShadow = true;
    scene.add(floor);
    dungeonObjects.push(floor);

    const roomPositions = [
        { x: 0, z: 0, type: 'entrance' },
        { x: 40, z: 0, type: 'hall' },
        { x: 0, z: -40, type: 'chamber' },
        { x: 40, z: -40, type: 'chamber' },
        { x: 20, z: -80, type: 'boss' }
    ];

    roomPositions.forEach((pos, i) => {
        createOutdoorArea(scene, pos.x, pos.z, 30, pos.type, i === roomPositions.length - 1);
    });

    for (let i = 0; i < 30; i++) {
        const x = (Math.random() - 0.5) * 100 + 20;
        const z = (Math.random() - 0.5) * 100 - 40;
        if (Math.random() > 0.5) {
            createTree(scene, x, z);
        } else {
            createRock(scene, x, z);
        }
    }

    const dungeon = {
        rooms: roomPositions,
        roomSize: 30,
        getEnemySpawnPoints: () => enemySpawnPoints,
        getChests: () => chests
    };

    return dungeon;
}

function createOutdoorArea(scene, x, z, size, type, isBossRoom) {
    const circleGeo = new THREE.CircleGeometry(size / 2, 32);
    const circleMat = new THREE.MeshStandardMaterial({
        color: 0x3d7a3d,
        roughness: 0.8
    });
    const clearing = new THREE.Mesh(circleGeo, circleMat);
    clearing.rotation.x = -Math.PI / 2;
    clearing.position.set(x, 0.01, z);
    clearing.receiveShadow = true;
    scene.add(clearing);
    dungeonObjects.push(clearing);

    if (isBossRoom) {
        const altarGeo = new THREE.BoxGeometry(8, 1.5, 8);
        const altarMat = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.6 });
        const altar = new THREE.Mesh(altarGeo, altarMat);
        altar.position.set(x, 0.75, z);
        altar.castShadow = true;
        altar.receiveShadow = true;
        scene.add(altar);
        dungeonObjects.push(altar);

        const pillar1 = createStonePillar(x - 5, z - 5);
        scene.add(pillar1);
        dungeonObjects.push(pillar1);

        const pillar2 = createStonePillar(x + 5, z - 5);
        scene.add(pillar2);
        dungeonObjects.push(pillar2);

        const pillar3 = createStonePillar(x - 5, z + 5);
        scene.add(pillar3);
        dungeonObjects.push(pillar3);

        const pillar4 = createStonePillar(x + 5, z + 5);
        scene.add(pillar4);
        dungeonObjects.push(pillar4);
    } else {
        const numTrees = Math.floor(Math.random() * 3) + 2;
        for (let i = 0; i < numTrees; i++) {
            const angle = (i / numTrees) * Math.PI * 2;
            const dist = size / 3;
            const tx = x + Math.cos(angle) * dist + (Math.random() - 0.5) * 5;
            const tz = z + Math.sin(angle) * dist + (Math.random() - 0.5) * 5;
            createTree(scene, tx, tz);
        }
    }

    enemySpawnPoints.push({ x: x + (Math.random() - 0.5) * size * 0.4, z: z + (Math.random() - 0.5) * size * 0.4 });

    if (!isBossRoom && Math.random() > 0.5) {
        const chest = createChest(x + (Math.random() - 0.5) * size * 0.5, z + (Math.random() - 0.5) * size * 0.5);
        scene.add(chest);
        chests.push(chest);
    } else if (isBossRoom) {
        enemySpawnPoints.push({ x: x, z: z });
    }
}

function createStonePillar(x, z) {
    const group = new THREE.Group();

    const baseGeo = new THREE.CylinderGeometry(0.8, 1, 4, 8);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x666666, roughness: 0.7 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 2;
    base.castShadow = true;
    group.add(base);

    const topGeo = new THREE.CylinderGeometry(1, 0.8, 1, 8);
    const top = new THREE.Mesh(topGeo, baseMat);
    top.position.y = 4.5;
    top.castShadow = true;
    group.add(top);

    group.position.set(x, 0, z);
    return group;
}

function createTree(scene, x, z) {
    const group = new THREE.Group();

    const trunkGeo = new THREE.CylinderGeometry(0.3, 0.5, 3, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1.5;
    trunk.castShadow = true;
    group.add(trunk);

    const foliageColors = [0x228b22, 0x2d8b2d, 0x3cb371];
    const foliageColor = foliageColors[Math.floor(Math.random() * foliageColors.length)];

    const foliageGeo = new THREE.ConeGeometry(2.5, 5, 8);
    const foliageMat = new THREE.MeshStandardMaterial({ color: foliageColor, roughness: 0.8 });
    const foliage = new THREE.Mesh(foliageGeo, foliageMat);
    foliage.position.y = 5;
    foliage.castShadow = true;
    group.add(foliage);

    const foliage2Geo = new THREE.ConeGeometry(2, 4, 8);
    const foliage2 = new THREE.Mesh(foliage2Geo, foliageMat);
    foliage2.position.y = 7;
    foliage2.castShadow = true;
    group.add(foliage2);

    group.position.set(x, 0, z);
    group.scale.setScalar(0.8 + Math.random() * 0.6);
    scene.add(group);
    dungeonObjects.push(group);
}

function createRock(scene, x, z) {
    const sizes = [0.8, 1.2, 1.5, 2];
    const size = sizes[Math.floor(Math.random() * sizes.length)];

    const rockGeo = new THREE.DodecahedronGeometry(size, 0);
    const grayShade = 0.4 + Math.random() * 0.3;
    const rockMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(grayShade, grayShade * 0.9, grayShade * 0.85),
        roughness: 0.9
    });
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.position.set(x, size * 0.3, z);
    rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
    dungeonObjects.push(rock);
}

function createChest(x, z) {
    const group = new THREE.Group();

    const baseGeo = new THREE.BoxGeometry(1.5, 1, 1);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.7 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 0.5;
    group.add(base);

    const lidGeo = new THREE.BoxGeometry(1.5, 0.4, 1);
    const lidMat = new THREE.MeshStandardMaterial({ color: 0xa0522d, roughness: 0.6 });
    const lid = new THREE.Mesh(lidGeo, lidMat);
    lid.position.y = 1.2;
    group.add(lid);

    const lockGeo = new THREE.BoxGeometry(0.25, 0.25, 0.15);
    const lockMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8 });
    const lock = new THREE.Mesh(lockGeo, lockMat);
    lock.position.set(0, 0.85, 0.5);
    group.add(lock);

    group.position.set(x, 0, z);
    group.userData = { isChest: true, opened: false };

    return group;
}

export function getDungeonObjects() {
    return dungeonObjects;
}