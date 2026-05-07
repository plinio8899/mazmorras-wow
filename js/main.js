import * as THREE from 'three';
import { createPlayer, updatePlayer, getPlayerMesh } from './player.js';
import { generateDungeon, getDungeonObjects } from './dungeon.js';
import { createEnemy, updateEnemies, getEnemies, createBoss, checkCombatCollision } from './enemies.js';
import { updateUI, showNotification, updateInventoryUI } from './ui.js';
import { initInventory, addItem, getEquippedItems, getInventory, calculateStats, setEquippedItem } from './inventory.js';

let scene, camera, renderer, clock;
let player, dungeon;
let enemies = [];
let isGameRunning = false;
let keys = {};
let mouseMovement = { x: 0, y: 0 };
let cameraRotation = { x: 0, y: 0 };
let cameraDistance = 12;
let playerStats = { hp: 100, maxHp: 100, attack: 10, defense: 5 };
let gameStats = { kills: 0, loot: 0 };
let isInventoryOpen = false;

function init() {
    scene = new THREE.Scene();
    scene.fog = null;

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 10);

    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('game-canvas'), antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffcc, 2.0);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    scene.add(dirLight);

    scene.background = new THREE.Color(0x64b5f6);

    clock = new THREE.Clock();

    initInventory();
    setupEventListeners();
    animate();
}

function setupEventListeners() {
    document.getElementById('btn-play').addEventListener('click', () => showScreen('lobby'));
    document.getElementById('btn-equipment').addEventListener('click', () => {
        updateEquipmentScreen();
        showScreen('equipment-screen');
    });
    document.getElementById('btn-stats').addEventListener('click', () => {
        updateStatsScreen();
        showScreen('stats-screen');
    });
    document.getElementById('btn-back-lobby').addEventListener('click', () => showScreen('main-menu'));
    document.getElementById('btn-back-equipment').addEventListener('click', () => showScreen('main-menu'));
    document.getElementById('btn-back-stats').addEventListener('click', () => showScreen('main-menu'));
    document.getElementById('btn-enter-dungeon').addEventListener('click', startGame);
    document.getElementById('btn-respawn').addEventListener('click', returnToMenu);
    document.getElementById('btn-victory-menu').addEventListener('click', returnToMenu);
    document.getElementById('close-inventory').addEventListener('click', closeInventory);
    document.getElementById('inventory-grid').addEventListener('click', handleInventoryClick);

    window.addEventListener('keydown', (e) => {
        keys[e.key.toLowerCase()] = true;
        if (e.key.toLowerCase() === 'i' && isGameRunning) toggleInventory();
        if (e.key.toLowerCase() === 'escape' && isGameRunning) toggleInventory();
    });
    window.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);

    document.addEventListener('pointerlockchange', () => {
        if (document.pointerLockElement && isGameRunning) {
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('click', onMouseClick);
        } else {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('click', onMouseClick);
        }
    });

    window.addEventListener('resize', onWindowResize);

    window.addEventListener('wheel', (e) => {
        if (isGameRunning) {
            cameraDistance += e.deltaY * 0.01;
            cameraDistance = Math.max(3, Math.min(25, cameraDistance));
        }
    });

    window.addEventListener('contextmenu', (e) => e.preventDefault());
}

function onMouseMove(event) {
    if (!isGameRunning) return;
    cameraRotation.y -= event.movementX * 0.003;
    cameraRotation.x += event.movementY * 0.003;
    cameraRotation.x = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, cameraRotation.x));
}

function onMouseClick(event) {
    if (!isGameRunning || isInventoryOpen) return;
    if (event.button === 0 && player && player.mesh) {
        attack();
    }
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => {
        s.classList.add('hidden');
        s.classList.remove('active');
    });
    const screen = document.getElementById(screenId);
    screen.classList.remove('hidden');
    screen.classList.add('active');
}

function startGame() {
    playerStats = { hp: 100, maxHp: 100, attack: 10, defense: 5 };
    gameStats = { kills: 0, loot: 0 };

    const equipped = getEquippedItems();
    if (equipped.weapon) playerStats.attack += equipped.weapon.bonus;
    if (equipped.armor) playerStats.defense += equipped.armor.bonus;
    if (equipped.armor) playerStats.maxHp += equipped.armor.bonus * 10;
    playerStats.hp = playerStats.maxHp;

    scene.clear();

    player = createPlayer();
    scene.add(player.mesh);

    dungeon = generateDungeon(scene);

    enemies = [];
    const enemyPositions = dungeon.getEnemySpawnPoints();
    enemyPositions.forEach((pos, i) => {
        if (i < enemyPositions.length - 1) {
            const enemy = createEnemy(pos);
            enemies.push(enemy);
            scene.add(enemy.mesh);
        }
    });

    const bossPos = enemyPositions[enemyPositions.length - 1];
    const boss = createBoss(bossPos);
    enemies.push(boss);
    scene.add(boss.mesh);

    isGameRunning = true;
    cameraRotation = { x: 0, y: 0 };

    showScreen('game-hud');
    document.getElementById('game-canvas').requestPointerLock();
    updateUI(playerStats, 'Dark Cavern');
    showNotification('Find the boss and defeat it!');
}

function attack() {
    if (!player || !player.mesh) return;

    const attackRange = 3;
    const attackDamage = playerStats.attack;

    const playerPos = player.mesh.position.clone();
    const direction = new THREE.Vector3(0, 0, -1);
    direction.applyQuaternion(camera.quaternion);
    direction.y = 0;
    direction.normalize();

    enemies.forEach(enemy => {
        if (!enemy.mesh || enemy.hp <= 0) return;
        const dist = playerPos.distanceTo(enemy.mesh.position);
        if (dist <= attackRange) {
            const toEnemy = enemy.mesh.position.clone().sub(playerPos).normalize();
            const dot = direction.dot(toEnemy);
            if (dot > 0.5) {
                const damage = Math.max(1, attackDamage - enemy.defense);
                enemy.hp -= damage;
                showNotification(`Hit ${enemy.name} for ${damage} damage!`);

                if (enemy.hp <= 0) {
                    if (enemy.isBoss) {
                        victory();
                    } else {
                        gameStats.kills++;
                        scene.remove(enemy.mesh);
                        if (Math.random() > 0.3) {
                            const item = addItem();
                            if (item) {
                                gameStats.loot++;
                                showNotification(`Loot: ${item.name}!`);
                            }
                        }
                    }
                }
            }
        }
    });

    player.animatingAttack = true;
    setTimeout(() => { player.animatingAttack = false; }, 300);
}

function checkCollision(newPos) {
    const boundaryX = 80;
    const boundaryZ = 100;

    if (newPos.x < -boundaryX || newPos.x > boundaryX ||
        newPos.z < -boundaryZ || newPos.z > 20) {
        return true;
    }

    return false;
}

function update(delta) {
    if (!isGameRunning || isInventoryOpen) return;

    const speed = 8 * delta;
    const direction = new THREE.Vector3();

    if (keys['w'] || keys['arrowup']) direction.z -= 1;
    if (keys['s'] || keys['arrowdown']) direction.z += 1;
    if (keys['a'] || keys['arrowleft']) direction.x -= 1;
    if (keys['d'] || keys['arrowright']) direction.x += 1;

    if (direction.length() > 0) {
        direction.normalize();
        direction.applyQuaternion(camera.quaternion);
        direction.y = 0;
        direction.normalize();

        const newPos = player.mesh.position.clone().add(direction.multiplyScalar(speed));

        if (!checkCollision(newPos)) {
            player.mesh.position.copy(newPos);

            if (!player.animatingAttack) {
                player.mesh.rotation.y = Math.atan2(direction.x, direction.z);
            }

            player.isMoving = true;
        } else {
            player.isMoving = false;
        }
    } else {
        player.isMoving = false;
    }

    const playerPos = player.mesh.position.clone();

    const targetX = Math.sin(cameraRotation.y) * Math.cos(cameraRotation.x) * cameraDistance;
    const targetY = Math.sin(cameraRotation.x) * cameraDistance;
    const targetZ = Math.cos(cameraRotation.y) * Math.cos(cameraRotation.x) * cameraDistance;

    camera.position.x = playerPos.x + targetX;
    camera.position.y = playerPos.y + 2 + targetY;
    camera.position.z = playerPos.z + targetZ;
    camera.lookAt(playerPos.x, playerPos.y + 1.5, playerPos.z);

    const equipped = getEquippedItems();
    playerStats.attack = 10;
    playerStats.defense = 5;
    playerStats.maxHp = 100;
    if (equipped.weapon) playerStats.attack += equipped.weapon.bonus;
    if (equipped.armor) playerStats.defense += equipped.armor.bonus;
    if (equipped.armor) playerStats.maxHp += equipped.armor.bonus * 10;

    updateEnemies(enemies, player.mesh, delta, playerStats, () => {
        playerStats.hp = 0;
        updateUI(playerStats);
        death();
    });

    updateUI(playerStats);
}

function death() {
    isGameRunning = false;
    document.exitPointerLock();
    showScreen('death-screen');
}

function victory() {
    isGameRunning = false;
    document.exitPointerLock();
    document.getElementById('victory-kills').textContent = gameStats.kills;
    document.getElementById('victory-loot').textContent = gameStats.loot;
    showScreen('victory-screen');
}

function returnToMenu() {
    isGameRunning = false;
    isInventoryOpen = false;
    scene.clear();
    showScreen('main-menu');
}

function toggleInventory() {
    isInventoryOpen = !isInventoryOpen;
    const modal = document.getElementById('inventory-modal');
    if (isInventoryOpen) {
        modal.classList.remove('hidden');
        updateInventoryUI(playerStats);
    } else {
        modal.classList.add('hidden');
    }
}

function closeInventory() {
    isInventoryOpen = false;
    document.getElementById('inventory-modal').classList.add('hidden');
}

function handleInventoryClick(event) {
    const slot = event.target.closest('.inv-item');
    if (!slot) return;

    const index = parseInt(slot.dataset.index);
    const inv = getInventory();
    const item = inv[index];

    if (item) {
        equipItem(index);
    }
}

function equipItem(index) {
    const inv = getInventory();
    const item = inv[index];
    if (!item) return;

    if (item.type === 'weapon' || item.type === 'armor' || item.type === 'shield') {
        const slot = `slot-${item.type === 'weapon' ? 'weapon' : item.type === 'armor' ? 'armor' : 'shield'}`;
        const currentSlot = document.getElementById(slot);

        const equipped = getEquippedItems();
        if (item.type === 'weapon' && equipped.weapon) {
            equipped.weapon.equipped = false;
        }
        if (item.type === 'armor' && equipped.armor) {
            equipped.armor.equipped = false;
        }
        if (item.type === 'shield' && equipped.shield) {
            equipped.shield.equipped = false;
        }

        setEquippedItem(item.type, item);

        currentSlot.querySelector('.slot-item').textContent = item.name;
        showNotification(`Equipped ${item.name}!`);

        const newEquipped = getEquippedItems();
        playerStats.attack = 10;
        playerStats.defense = 5;
        playerStats.maxHp = 100;
        if (newEquipped.weapon) playerStats.attack += newEquipped.weapon.bonus;
        if (newEquipped.armor) playerStats.defense += newEquipped.armor.bonus;
        if (newEquipped.armor) playerStats.maxHp += newEquipped.armor.bonus * 10;

        updateInventoryUI(playerStats);
    }
}

function updateEquipmentScreen() {
    const equipped = getEquippedItems();
    document.querySelector('#slot-weapon .slot-item').textContent = equipped.weapon ? equipped.weapon.name : 'Fists';
    document.querySelector('#slot-armor .slot-item').textContent = equipped.armor ? equipped.armor.name : 'Cloth';
    document.querySelector('#slot-shield .slot-item').textContent = equipped.shield ? equipped.shield.name : 'None';
}

function updateStatsScreen() {
    const stats = JSON.parse(localStorage.getItem('dungeonRoyaleStats')) || { kills: 0, wins: 0, dungeons: 0 };
    document.getElementById('total-kills').textContent = stats.kills;
    document.getElementById('total-wins').textContent = stats.wins;
    document.getElementById('total-dungeons').textContent = stats.dungeons;
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    update(delta);
    renderer.render(scene, camera);
}

init();