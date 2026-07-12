// player.js - Definição e gerenciamento do jogador

class Player {
    constructor() {
        this.name = '';
        this.race = '';
        this.class = '';
        this.tome = '';

        this.life = 0;
        this.maxLife = 0;
        this.mana = 0;
        this.maxMana = 0;
        this.attack = 0;
        this.magicalPower = 0;

        this.level = 1;
        this.xp = 0;

        this.relicName = 'Relíquia Adormecida';
        this.relicAttackBonus = 0;
        this.relicEvolutionStage = 0;
        this.relicXPBonus = 0.0;

        this.choicesMade = 0;
        this.tomeAwakened = false;
        this.classAwakened = false;

        this.equippedFragments = [];
        this.relicFragments = [];

        this.tomeUsesThisRoom = 0;
        this.classUsesThisRoom = 0;
    }

    applyInitialAttributes() {
        switch (this.class) {
            case 'Cavaleiro Arcano': this.maxLife = 120; this.maxMana = 30; this.attack = 14; this.magicalPower = 6; break;
            case 'Feiticeiro': this.maxLife = 90; this.maxMana = 60; this.attack = 10; this.magicalPower = 12; break;
            case 'Invocador': this.maxLife = 100; this.maxMana = 45; this.attack = 12; this.magicalPower = 9; break;
        }
        switch (this.race) {
            case 'Humano': this.maxLife += 10; this.attack += 2; break;
            case 'Elfo': this.maxMana += 15; this.attack += 3; break;
            case 'Demônio': this.maxLife += 15; this.attack += 4; break;
        }
        switch (this.tome) {
            case 'Tomo do Fogo': this.magicalPower += 7; break;
            case 'Tomo da Água': this.maxMana += 15; break;
            case 'Tomo da Terra': this.maxLife += 15; this.attack += 3; break;
            case 'Tomo do Vento': this.attack += 5; break;
            case 'Tomo da Luz': this.maxLife += 8; this.maxMana += 10; this.magicalPower += 4; break;
            case 'Tomo das Trevas': this.magicalPower += 12; this.maxLife -= 5; break;
        }
        if (this.maxLife < 1) this.maxLife = 1;
        this.life = this.maxLife;
        this.mana = this.maxMana;
    }

    initializeRelic() {
        const combo = this.race + '_' + this.class;
        const relics = {
            'Humano_Cavaleiro Arcano': { name: 'Núcleo do Guardião', bonus: 3 },
            'Humano_Feiticeiro': { name: 'Orbe Arcano', bonus: 2 },
            'Humano_Invocador': { name: 'Cristal Espiritual', bonus: 2 },
            'Elfo_Cavaleiro Arcano': { name: 'Lágrima do Éter', bonus: 3 },
            'Elfo_Feiticeiro': { name: 'Olho do Dragão', bonus: 4 },
            'Elfo_Invocador': { name: 'Essência de Sylvaris', bonus: 2 },
            'Demônio_Cavaleiro Arcano': { name: 'Escama Primordial', bonus: 5 },
            'Demônio_Feiticeiro': { name: 'Chama do Abismo', bonus: 6 },
            'Demônio_Invocador': { name: 'Pacto de Umbra', bonus: 4 }
        };
        const relic = relics[combo] || { name: 'Relíquia Adormecida', bonus: 1 };
        this.relicName = relic.name;
        this.relicAttackBonus = relic.bonus;
    }

    getEquippedFragmentBonus(type) {
        let bonus = 0;
        for (const f of this.equippedFragments) {
            if (type === 'ataque' && f.includes('+2 Ataque')) bonus += 2;
            if (type === 'ataque' && f.includes('+1 Ataque')) bonus += 1;
            if (type === 'poder' && f.includes('+2 Poder Mágico')) bonus += 2;
            if (type === 'poder' && f.includes('+1 Poder Mágico')) bonus += 1;
            if (type === 'mana' && f.includes('+5 Mana')) bonus += 5;
            if (type === 'mana' && f.includes('+3 Mana')) bonus += 3;
            if (type === 'vida' && f.includes('+5 Vida')) bonus += 5;
            if (type === 'vida' && f.includes('+3 Vida')) bonus += 3;
        }
        return bonus;
    }

    getTotalAttack() {
        return this.attack + this.relicAttackBonus + this.getEquippedFragmentBonus('ataque');
    }

    getTotalMagicalPower() {
        return this.magicalPower + this.getEquippedFragmentBonus('poder');
    }

    gainXP(amount, onLevelUp = null) {
        if (this.level >= 15) return;
        amount = Math.floor(amount * (1.0 + this.relicXPBonus));
        this.xp += amount;
        if (onLevelUp) UI.addGameText(`+${amount} XP.`);
        while (this.level < 15 && this.xp >= XP_TABLE[this.level]) {
            this.xp -= XP_TABLE[this.level];
            this.levelUp();
            if (onLevelUp) onLevelUp();
        }
        if (this.level >= 15) this.xp = 0;
    }

    levelUp() {
        if (this.level >= 15) return;
        this.level++;
        this.maxLife += 10;
        this.maxMana += 5;
        this.attack += 1;
        this.magicalPower += 1;

        if (this.level === 5 && this.relicEvolutionStage === 0) {
            this.relicEvolutionStage = 1;
            this.relicAttackBonus += 4;
        } else if (this.level === 10 && this.relicEvolutionStage === 1) {
            this.relicEvolutionStage = 2;
            this.relicAttackBonus += 6;
        } else if (this.level === 15) {
            this.relicEvolutionStage = 3;
            this.relicAttackBonus += 12;
        }

        this.life = this.maxLife;
        this.mana = this.maxMana;
    }
}

const XP_TABLE = {
    1: 30, 2: 50, 3: 70, 4: 90, 5: 115, 6: 140, 7: 170, 8: 205,
    9: 245, 10: 290, 11: 345, 12: 410, 13: 485, 14: 570, 15: 0
};

const RACES = ['Humano', 'Elfo', 'Demônio'];
const CLASSES = ['Cavaleiro Arcano', 'Feiticeiro', 'Invocador'];
const TOMES = ['Tomo do Fogo', 'Tomo da Água', 'Tomo da Terra', 'Tomo do Vento', 'Tomo da Luz', 'Tomo das Trevas'];