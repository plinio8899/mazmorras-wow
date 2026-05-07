const itemTemplates = [
    { name: 'Iron Sword', type: 'weapon', rarity: 'common', bonus: 5, icon: '🗡️' },
    { name: 'Steel Blade', type: 'weapon', rarity: 'uncommon', bonus: 10, icon: '⚔️' },
    { name: 'Flame Sword', type: 'weapon', rarity: 'rare', bonus: 15, icon: '🔥' },
    { name: 'Shadow Fang', type: 'weapon', rarity: 'epic', bonus: 25, icon: '🌑' },
    { name: 'Leather Vest', type: 'armor', rarity: 'common', bonus: 3, icon: '👕' },
    { name: 'Chainmail', type: 'armor', rarity: 'uncommon', bonus: 6, icon: '⛓️' },
    { name: 'Plate Armor', type: 'armor', rarity: 'rare', bonus: 10, icon: '🛡️' },
    { name: 'Demon Hide', type: 'armor', rarity: 'epic', bonus: 18, icon: '👹' },
    { name: 'Wooden Shield', type: 'shield', rarity: 'common', bonus: 2, icon: '🪵' },
    { name: 'Iron Shield', type: 'shield', rarity: 'uncommon', bonus: 5, icon: '🛡️' },
    { name: 'Tower Shield', type: 'shield', rarity: 'rare', bonus: 8, icon: '🏰' },
    { name: 'Aegis', type: 'shield', rarity: 'epic', bonus: 15, icon: '⚡' }
];

const INVENTORY_SIZE = 20;
const inventory = new Array(INVENTORY_SIZE).fill(null);
const equipped = { weapon: null, armor: null, shield: null };

export function initInventory() {
    for (let i = 0; i < INVENTORY_SIZE; i++) inventory[i] = null;
    equipped.weapon = null;
    equipped.armor = null;
    equipped.shield = null;
}

export function addItem(template = null) {
    const emptySlot = inventory.findIndex(slot => slot === null);
    if (emptySlot === -1) return null;

    const itemTemplate = template || itemTemplates[Math.floor(Math.random() * itemTemplates.length)];
    const item = {
        id: Date.now() + Math.random(),
        ...itemTemplate,
        equipped: false
    };

    inventory[emptySlot] = item;
    return item;
}

export function removeItem(index) {
    if (index >= 0 && index < inventory.length) {
        inventory[index] = null;
    }
}

export function getEquippedItems() {
    return equipped;
}

export function equipItem(index) {
    const item = inventory[index];
    if (!item) return false;

    const slot = item.type;
    if (equipped[slot]) {
        equipped[slot].equipped = false;
    }

    item.equipped = true;
    equipped[slot] = item;
    return true;
}

export function unequipItem(slot) {
    if (equipped[slot]) {
        equipped[slot].equipped = false;
        equipped[slot] = null;
    }
}

export function calculateStats(baseStats) {
    const equippedItems = getEquippedItems();
    let attack = baseStats.attack;
    let defense = baseStats.defense;
    let maxHp = baseStats.maxHp;

    if (equippedItems.weapon) attack += equippedItems.weapon.bonus;
    if (equippedItems.armor) {
        defense += equippedItems.armor.bonus;
        maxHp += equippedItems.armor.bonus * 10;
    }
    if (equippedItems.shield) defense += equippedItems.shield.bonus;

    return { attack, defense, maxHp };
}

export function getInventory() {
    return inventory;
}

export function setEquippedItem(type, item) {
    if (equipped[type]) {
        equipped[type].equipped = false;
    }
    if (item) {
        item.equipped = true;
    }
    equipped[type] = item;
}