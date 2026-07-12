// inventory.js - Gerenciamento de inventário e itens

class Inventory {
    constructor() {
        this.items = [];
        this.maxItems = 10;
        this.totalChestsOpened = 0;
    }

    // Adiciona item ao inventário
    addItem(item) {
        if (this.items.length >= this.maxItems) {
            return false; // Inventário cheio
        }
        this.items.push(item);
        return true;
    }

    // Remove item
    removeItem(index) {
        if (index >= 0 && index < this.items.length) {
            return this.items.splice(index, 1)[0];
        }
        return null;
    }

    // Verifica se o item é de combate
    static isCombatItem(item) {
        const combatItems = [
            'Fragmento de Éter', 'Página Perdida', 'Cristal Arcano',
            'Núcleo Rúnico', 'Elixir de Vida', 'Relógio Arcano', 'Pedra do Eco'
        ];
        return combatItems.includes(item);
    }

    // Descrição do item
    static getItemDesc(item) {
        const descriptions = {
            'Fragmento de Éter': 'Recupera 40 de Mana',
            'Página Perdida': 'Concede 50 XP',
            'Cristal Arcano': '+5 Poder Mágico por 3 turnos',
            'Núcleo Rúnico': 'Aumenta defesa por 3 turnos',
            'Elixir de Vida': 'Cura 50% da Vida máxima',
            'Relógio Arcano': 'Concede uma ação extra no turno',
            'Pedra do Eco': 'Concede 30 XP',
            'Essência Dracônica': '+10 de Vida máxima permanente',
            'Chave Antiga': 'Abre baús trancados'
        };
        return descriptions[item] || '';
    }

    // Gera conteúdo do baú
    generateChestContent() {
        this.totalChestsOpened++;
        // Pity: a cada 4 baús, fragmento raro garantido
        if (this.totalChestsOpened % 4 === 0) {
            const rare = [
                "Fragmento Lendário (+2 Ataque, +2 Defesa)",
                "Fragmento Lendário (+2 Poder Mágico, +5 Mana)",
                "Fragmento Lendário (+5 Vida, +2 Ataque)"
            ];
            return rare[Math.floor(Math.random() * rare.length)];
        } else {
            if (Math.random() < 0.5) {
                const commonFrags = [
                    "Fragmento de Ataque (+2 Ataque)", "Fragmento de Defesa (+2 Defesa)",
                    "Fragmento de Poder Mágico (+2 Poder Mágico)", "Fragmento de Mana (+5 Mana)",
                    "Fragmento de Vida (+5 Vida)", "Fragmento Equilibrado (+1 Ataque, +1 Defesa)",
                    "Fragmento Arcano (+1 Poder Mágico, +3 Mana)", "Fragmento Vital (+3 Vida, +1 Ataque)",
                    "Fragmento do Guardião (+2 Defesa, +3 Vida)"
                ];
                return commonFrags[Math.floor(Math.random() * commonFrags.length)];
            } else {
                const items = [
                    "Fragmento de Éter", "Página Perdida", "Cristal Arcano",
                    "Núcleo Rúnico", "Elixir de Vida", "Relógio Arcano",
                    "Pedra do Eco", "Essência Dracônica"
                ];
                return items[Math.floor(Math.random() * items.length)];
            }
        }
    }

    // Usa item de combate
    useCombatItem(item, player, battleState) {
        switch (item) {
            case 'Fragmento de Éter':
                player.mana = Math.min(player.mana + 40, player.maxMana);
                return '+40 Mana';
            case 'Página Perdida':
                player.gainXP(50);
                return '+50 XP';
            case 'Cristal Arcano':
                battleState.attackBuffTurns = 3;
                return '+5 PM por 3 turnos';
            case 'Núcleo Rúnico':
                battleState.defenseBuffTurns = 3;
                return 'Defesa aumentada por 3 turnos';
            case 'Elixir de Vida':
                const heal = Math.floor(player.maxLife * 0.5);
                player.life = Math.min(player.life + heal, player.maxLife);
                return `+${heal} Vida`;
            case 'Relógio Arcano':
                battleState.extraAction = true;
                return 'Ação extra concedida';
            case 'Pedra do Eco':
                player.gainXP(30);
                return '+30 XP';
            default:
                return 'Item usado';
        }
    }

    // Usa item fora de combate
    useFreeItem(item, player) {
        switch (item) {
            case 'Página Perdida':
                player.gainXP(50);
                return '+50 XP';
            case 'Pedra do Eco':
                player.gainXP(30);
                return '+30 XP';
            case 'Fragmento de Éter':
                player.mana = Math.min(player.mana + 40, player.maxMana);
                return '+40 Mana';
            case 'Elixir de Vida':
                const heal = Math.floor(player.maxLife * 0.5);
                player.life = Math.min(player.life + heal, player.maxLife);
                return `+${heal} Vida`;
            case 'Essência Dracônica':
                player.maxLife += 10;
                player.life += 10;
                return 'Vida máxima +10';
            default:
                return 'Item sem efeito fora de combate';
        }
    }
}