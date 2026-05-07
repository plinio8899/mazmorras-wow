import { getInventory, getEquippedItems } from './inventory.js';

export function updateUI(stats, dungeonName = '') {
    if (!stats) return;

    const hpPercent = (stats.hp / stats.maxHp) * 100;
    const hpFill = document.getElementById('hp-fill');
    const hpText = document.getElementById('hp-text');

    if (hpFill) hpFill.style.width = `${Math.max(0, hpPercent)}%`;
    if (hpText) hpText.textContent = `${Math.max(0, stats.hp)}/${stats.maxHp}`;

    const dungeonEl = document.getElementById('dungeon-name');
    if (dungeonEl && dungeonName) dungeonEl.textContent = dungeonName;
}

export function showNotification(message, duration = 2000) {
    const notification = document.getElementById('notification');
    const text = document.getElementById('notification-text');

    if (!notification || !text) return;

    text.textContent = message;
    notification.classList.remove('hidden');

    setTimeout(() => {
        notification.classList.add('hidden');
    }, duration);
}

export function updateInventoryUI(stats) {
    const grid = document.getElementById('inventory-grid');
    if (!grid) return;

    const inv = getInventory();
    const equipped = getEquippedItems();

    grid.innerHTML = '';

    for (let i = 0; i < inv.length; i++) {
        const item = inv[i];
        const slot = document.createElement('div');
        slot.className = 'inv-item';
        slot.dataset.index = i;

        if (item) {
            slot.innerHTML = `
                <span>${item.icon}</span>
                <span class="item-rarity rarity-${item.rarity}">${item.rarity}</span>
            `;
            if (item.equipped) slot.classList.add('equipped');
        }

        grid.appendChild(slot);
    }

    if (stats) {
        let attack = 10;
        let defense = 5;
        let maxHp = 100;

        if (equipped.weapon) attack += equipped.weapon.bonus;
        if (equipped.armor) {
            defense += equipped.armor.bonus;
            maxHp += equipped.armor.bonus * 10;
        }
        if (equipped.shield) defense += equipped.shield.bonus;

        document.getElementById('inv-hp').textContent = maxHp;
        document.getElementById('inv-attack').textContent = attack;
        document.getElementById('inv-defense').textContent = defense;
    }
}

export function updateLobbyStats(stats) {
    if (!stats) return;

    const statHp = document.getElementById('stat-hp');
    const statAttack = document.getElementById('stat-attack');
    const statDefense = document.getElementById('stat-defense');

    if (statHp) statHp.textContent = stats.maxHp;
    if (statAttack) statAttack.textContent = stats.attack;
    if (statDefense) statDefense.textContent = stats.defense;
}