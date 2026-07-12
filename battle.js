// battle.js - Sistema de combate completo

class BattleSystem {
    constructor(player, inventory) {
        this.player = player;
        this.inventory = inventory;
        this.state = {
            defending: false,
            burning: false,
            burnDmg: 0,
            waterShield: false,
            spiritShieldTurns: 0,
            attackBuffTurns: 0,
            defenseBuffTurns: 0,
            extraAction: false
        };
        this.enemy = null;
        this.isBoss = false;
    }

    // Inicia combate normal
    startCombat(roomIndex) {
        const possible = ROOM_ENEMIES[roomIndex] || [0];
        const idx = possible[Math.floor(Math.random() * possible.length)];
        this.enemy = {
            name: ENEMY_DATA.names[idx],
            life: ENEMY_DATA.baseLife[idx] + (this.player.level * 2),
            attack: ENEMY_DATA.baseAttack[idx] + Math.floor(this.player.level / 3),
            xpReward: ENEMY_DATA.xpReward[idx],
            drop: ENEMY_DATA.drops[idx],
            index: idx
        };
        this.isBoss = false;
        this.resetState();
        return this.enemy;
    }

    // Inicia luta contra mini-boss
    startMiniBossFight(roomIndex) {
        let bossLife = MINIBOSS_DATA.life[roomIndex];
        let bossAttack = MINIBOSS_DATA.attack[roomIndex];
        let bossName = MINIBOSS_DATA.names[roomIndex];
        if (roomIndex === 9) {
            bossLife = 350;
            bossAttack = 48;
            bossName = "Nocthar, o Último Arquivista";
        }
        this.enemy = {
            name: bossName,
            life: bossLife,
            attack: bossAttack,
            xpReward: MINIBOSS_DATA.xpReward[roomIndex],
            drop: null,
            index: 99 // índice especial para boss
        };
        this.isBoss = true;
        this.resetState();
        return this.enemy;
    }

    resetState() {
        this.state = {
            defending: false,
            burning: false,
            burnDmg: 0,
            waterShield: false,
            spiritShieldTurns: 0,
            attackBuffTurns: 0,
            defenseBuffTurns: 0,
            extraAction: false
        };
    }

    // Processa ação do jogador (retorna false se precisa tentar outra ação)
    processAction(action, choice = null) {
        const p = this.player;
        const e = this.enemy;
        const s = this.state;

        switch (action) {
            case 'attack': {
                const atkFrag = p.getEquippedFragmentBonus('ataque');
                const buff = s.attackBuffTurns > 0 ? 5 : 0;
                let dmg = Math.max(1, p.getTotalAttack() + atkFrag + buff);
                e.life -= dmg;
                return { success: true, msg: `⚔️ ATAQUE FÍSICO: Você brande sua arma e causa ${dmg} de dano!` };
            }
            case 'tome': {
                if (this.player.tomeUsesThisRoom >= MAX_USES_PER_ROOM) {
                    return { success: true, msg: 'Limite de habilidades do Tomo atingido nesta área.' };
                }
                if (p.mana < 10) {
                    return { success: false, msg: 'Mana insuficiente! Escolha outra ação.' };
                }
                p.mana -= 10;
                this.player.tomeUsesThisRoom++;
                return this.useTomeAbility();
            }
            case 'class': {
                if (this.player.classUsesThisRoom >= MAX_USES_PER_ROOM) {
                    return { success: true, msg: 'Limite de habilidades de Classe atingido nesta área.' };
                }
                if (p.mana < 8) {
                    return { success: false, msg: 'Mana insuficiente! Escolha outra ação.' };
                }
                p.mana -= 8;
                this.player.classUsesThisRoom++;
                return this.useClassAbility(choice);
            }
            case 'defend': {
                s.defending = true;
                return { success: true, msg: 'Você se defende. O próximo dano será reduzido pela metade.' };
            }
            case 'item': {
                // Gerenciado externamente
                return { success: true, msg: '' };
            }
            default:
                return { success: true, msg: '' };
        }
    }

    // Habilidade do Tomo
    useTomeAbility() {
        const p = this.player;
        const e = this.enemy;
        const s = this.state;
        const pmFrag = p.getEquippedFragmentBonus('poder');

        if (p.level >= 15 && !p.tomeAwakened) {
            p.tomeAwakened = true;
        }

        let dmg, msg;
        switch (p.tome) {
            case 'Tomo do Fogo':
                dmg = Math.max(1, Math.floor((p.getTotalMagicalPower()) * 1.8));
                if (p.level >= 5) dmg += 8;
                if (p.level >= 10) s.burnDmg = 10;
                if (p.level >= 15) dmg = Math.floor(dmg * 1.5);
                e.life -= dmg;
                s.burning = true;
                s.burnDmg = p.level >= 10 ? 10 : 6;
                msg = `🔥 MAGIA: Labareda Arcana causa ${dmg} de dano + queimadura!`;
                break;
            case 'Tomo da Água':
                s.waterShield = true;
                if (p.level >= 5) p.life = Math.min(p.life + 15, p.maxLife);
                msg = '💧 MAGIA: Escudo de Ondas ativado!';
                break;
            case 'Tomo da Terra':
                dmg = Math.max(1, p.magicalPower + pmFrag + 5);
                if (p.level >= 5) dmg += 10;
                if (p.level >= 10) e.life -= 15;
                if (p.level >= 15) dmg *= 2;
                e.life -= dmg;
                msg = `🌿 MAGIA: Raiz Aprisionante causa ${dmg} de dano.`;
                break;
            case 'Tomo do Vento':
                const atkFrag = p.getEquippedFragmentBonus('ataque');
                dmg = Math.max(1, p.getTotalAttack() + atkFrag + 8);
                if (p.level >= 5) dmg += 10;
                if (p.level >= 10) dmg = Math.floor(dmg * 1.5);
                if (p.level >= 15) dmg *= 2;
                e.life -= dmg;
                msg = `💨 MAGIA: Lâmina Cortante causa ${dmg} de dano.`;
                break;
            case 'Tomo da Luz':
                let heal = Math.floor(p.maxLife * 0.2);
                if (p.level >= 5) heal = Math.floor(p.maxLife * 0.3);
                if (p.level >= 10) p.mana = Math.min(p.mana + 15, p.maxMana);
                if (p.level >= 15) heal = Math.floor(p.maxLife * 0.5);
                p.life = Math.min(p.life + heal, p.maxLife);
                msg = `✨ MAGIA: Fulgor Curativo restaura ${heal} de Vida!`;
                break;
            case 'Tomo das Trevas':
                dmg = Math.max(1, (p.magicalPower + pmFrag) * 2 + 5);
                let self = Math.floor(p.maxLife * 0.08);
                if (p.level >= 5) { dmg += 15; self += 5; }
                if (p.level >= 10) self = Math.floor(self / 2);
                if (p.level >= 15) { dmg *= 2; self = 0; }
                e.life -= dmg;
                p.life -= self;
                msg = `🌑 MAGIA: Sombra Devoradora causa ${dmg} de dano, -${self} Vida.`;
                break;
            default:
                msg = 'Habilidade desconhecida.';
        }
        return { success: true, msg };
    }

    // Habilidade de Classe
  useClassAbility(choice) {
    const p = this.player;
    const e = this.enemy;
    const s = this.state;
    const atkFrag = p.getEquippedFragmentBonus('ataque');
    const pmFrag = p.getEquippedFragmentBonus('poder');

    if (p.level >= 15 && !p.classAwakened) {
        p.classAwakened = true;
    }

    let dmg, msg;
    switch (p.class) {
        case 'Cavaleiro Arcano':
            if (choice === '1') {
                dmg = Math.max(1, p.getTotalAttack() + atkFrag + 10);
                e.life -= dmg;
                msg = `🗡️ Golpe Pesado: Um golpe concentrado que despedaça a guarda inimiga causando ${dmg} de dano físico.`;
            } else if (choice === '2') {
                const hit1 = Math.max(1, Math.floor(p.getTotalAttack() / 2));
                const hit2 = Math.max(1, Math.floor(p.getTotalAttack() / 2));
                dmg = hit1 + hit2;
                e.life -= dmg;
                msg = `⚔️ Ataque Duplo: Dois golpes rápidos em sequência! Cada ataque atinge o inimigo causando ${hit1} e ${hit2} de dano (total ${dmg}).`;
            } else if (choice === '3') {
                dmg = p.getTotalAttack();
                e.life -= dmg;
                msg = `💥 Investida: Você avança com força total, impactando e causando ${dmg} de dano direto.`;
            } else if (choice === '4' && p.level >= 5) {
                dmg = Math.floor(p.getTotalAttack() * 2.2);
                e.life -= dmg;
                msg = `✨ Lâmina Arcana: Energia pura do Éter envolve sua relíquia. Um corte devastador que rasga a realidade causando ${dmg} de dano supremo!`;
            } else {
                return { success: true, msg: 'Inválido.' };
            }
            break;
        case 'Feiticeiro':
            if (choice === '1') {
                dmg = Math.max(1, Math.floor(p.getTotalMagicalPower() * 2.0));
                e.life -= dmg;
                msg = `🔥 Bola de Fogo: Uma esfera flamejante explode contra o inimigo, queimando tudo ao redor e causando ${dmg} de dano mágico.`;
            } else if (choice === '2') {
                dmg = p.getTotalMagicalPower() + 5;
                e.life -= dmg;
                msg = `⚡ Raio Arcano: Um relâmpago de energia pura atinge o inimigo instantaneamente causando ${dmg} de dano mágico.`;
            } else if (choice === '3') {
                dmg = Math.floor(p.getTotalMagicalPower() * 0.9) * 2;
                e.life -= dmg;
                msg = `🌪️ Tempestade: O céu se fecha! Ventos e raios castigam o campo de batalha, atingindo o inimigo duas vezes para um total de ${dmg} de dano mágico.`;
            } else if (choice === '4' && p.level >= 5) {
                dmg = p.getTotalMagicalPower() * 3;
                e.life -= dmg;
                msg = `☄️ Meteoro Arcano: Você invoca uma rocha flamejante dos céus! O impacto é catastrófico, causando ${dmg} de dano mágico massivo!`;
            } else {
                return { success: true, msg: 'Inválido.' };
            }
            break;
        case 'Invocador':
            if (choice === '1') {
                dmg = p.getTotalMagicalPower() + 5;
                e.life -= dmg;
                msg = `🐺 Lobo Espiritual: Um lobo feito de pura essência do Éter avança sobre o inimigo, dilacerando com presas espectrais e causando ${dmg} de dano espiritual.`;
            } else if (choice === '2') {
                s.spiritShieldTurns = 2;
                return { success: true, msg: '🛡️ Escudo Espiritual: Espíritos ancestrais formam uma barreira etérea ao seu redor. Dano recebido será reduzido em 30% por 2 turnos.' };
            } else if (choice === '3') {
                dmg = Math.floor(p.getTotalMagicalPower() * 1.5);
                e.life -= dmg;
                msg = `💫 Explosão Astral: Energia espiritual concentrada explode em ondas concêntricas, varrendo o campo de batalha e causando ${dmg} de dano astral.`;
            } else if (choice === '4' && p.level >= 5) {
                dmg = p.getTotalMagicalPower() * 2;
                p.life = Math.min(p.life + 25, p.maxLife);
                e.life -= dmg;
                msg = `🌟 Avatar Espiritual: Você se funde com um espírito ancestral! Uma explosão de luz consome o inimigo causando ${dmg} de dano, enquanto a energia residual cura 25 de sua Vida.`;
                return { success: true, msg };
            } else {
                return { success: true, msg: 'Inválido.' };
            }
            break;
        default:
            msg = 'Classe desconhecida.';
    }
    return { success: true, msg };
}

    // Turno do inimigo
    enemyTurn() {
        const e = this.enemy;
        const p = this.player;
        const s = this.state;

        let dmg = Math.max(1, e.attack);
        if (s.defending) dmg = Math.floor(dmg / 2);
        if (s.waterShield) {
            dmg = Math.floor(dmg * 0.8);
            s.waterShield = false;
        }
        if (s.spiritShieldTurns > 0) {
            dmg = Math.floor(dmg * 0.7);
        }

        p.life -= dmg;
        return `${e.name} causa ${dmg} de dano!`;
    }

    // Atualiza efeitos temporários
    updateEffects() {
        if (this.state.attackBuffTurns > 0) this.state.attackBuffTurns--;
        if (this.state.defenseBuffTurns > 0) this.state.defenseBuffTurns--;
        if (this.state.spiritShieldTurns > 0) this.state.spiritShieldTurns--;
    }

    // Verifica queimadura
    applyBurning() {
        if (this.state.burning && this.enemy.life > 0) {
            this.enemy.life -= this.state.burnDmg;
            return `Queimadura: -${this.state.burnDmg} HP`;
        }
        return null;
    }

    // Verifica se o inimigo morreu
    isEnemyDead() {
        return this.enemy.life <= 0;
    }

    // Verifica se o jogador morreu
    isPlayerDead() {
        return this.player.life <= 0;
    }

    // Drop de chave (10%)
    dropKey() {
        if (Math.random() < 0.1) {
            return 'Chave Antiga';
        }
        return null;
    }
}

const MAX_USES_PER_ROOM = 3;