// game.js - Lógica principal de exploração e fluxo do jogo

class Game {
    constructor() {
        this.player = new Player();
        this.inventory = new Inventory();
        this.battleSystem = new BattleSystem(this.player, this.inventory);
        this.eventSystem = new EventSystem(this.player, this.inventory);

        this.currentRoom = 0;
        this.gameRunning = true;
        this.defeatedNocthar = false;

        this.roomExploration = {};
        this.roomRested = {};
        this.roomMiniBossDefeated = {};
        this.roomHasChest = {};
        this.roomNpcEncountered = {};

        this.tomeUsesThisRoom = 0;
        this.classUsesThisRoom = 0;

        this.rooms = {
            0: "Academia Arcana",
            1: "Floresta de Sylvaris",
            2: "Minas de Ignis",
            3: "Cidade de Nivalis",
            4: "Ruínas Celestiais",
            5: "Pântano Sombrio",
            6: "Castelo Solaris",
            7: "Biblioteca Infinita",
            8: "Reino de Umbra",
            9: "Núcleo do Éter"
        };

        this.roomDescriptions = {
            0: "A centenária escola de magos está em ruínas. Seu velho mestre, Kael, desapareceu misteriosamente.",
            1: "A dríade Elara definha junto com a magia da floresta.",
            2: "O ferreiro Durin esconde um segredo sobre Nocthar.",
            3: "Lady Seraphina enfrenta uma revolta pela escassez de recursos.",
            4: "Sir Aldric vaga como espectro, corrompido pelo mesmo poder que seduziu Nocthar.",
            5: "A bruxa Morgana conheceu Nocthar antes da tragédia que o consumiu.",
            6: "O capitão Marcus resiste com um pequeno grupo nas masmorras do castelo.",
            7: "Alistair guarda a verdade sobre a origem dos Tomos Arcanos.",
            8: "A Rainha Sombria foi a primeira vítima da transformação de Nocthar.",
            9: "Nocthar prepara o ritual final para drenar todo o Éter restante."
        };

        this.roomRecommendedLevel = { 0:1, 1:2, 2:3, 3:4, 4:5, 5:6, 6:8, 7:10, 8:12, 9:15 };

        for (let i = 0; i < 10; i++) {
            this.roomExploration[i] = 0;
            this.roomRested[i] = false;
            this.roomMiniBossDefeated[i] = false;
            this.roomHasChest[i] = false;
            this.roomNpcEncountered[i] = false;
        }
    }

    // ========== INÍCIO E INTRODUÇÃO ==========
    start() {
        UI.clearGameText();
        UI.addGameText("╔══════════════════════════════════╗");
        UI.addGameText("║   CHRONICLES OF AETHERIS        ║");
        UI.addGameText("║      O Último Tomo              ║");
        UI.addGameText("╚══════════════════════════════════╝");
        UI.showChoices([
            { text: "Novo Jogo", action: () => this.showIntroStory() },
            { text: "Créditos", action: () => {
                UI.clearGameText();
                UI.addGameText("Desenvolvido por Marcos David e Marlon Ronie");
                UI.addGameText("para a disciplina de Lógica de Programação.");
                UI.showChoices([{ text: "Voltar", action: () => this.start() }]);
            }}
        ]);
    }

    showIntroStory() {
        UI.clearGameText();
        UI.addGameText("Após séculos de paz, os Tomos Arcanos deixam de escolher novos portadores.");
        UI.addGameText("A magia começa a desaparecer. Os reinos entram em conflito,");
        UI.addGameText("enquanto criaturas corrompidas surgem por todo o continente.");
        UI.addGameText("");
        UI.addGameText("Você, portador de um Tomo Arcano, é a última esperança.");
        UI.addGameText("Mas há alguém nas sombras: Nocthar, o Último Arquivista.");
        UI.addGameText("Ele acredita que a única salvação é destruir toda a magia...");
        UI.showChoices([{ text: "Começar Jornada", action: () => this.createCharacter() }]);
    }

    // ========== CRIAÇÃO DE PERSONAGEM ==========
    createCharacter() {
        UI.clearGameText();
        UI.addGameText("══════════ CRIAÇÃO DE PERSONAGEM ══════════");
        UI.showInput("Digite o nome do herói:", (name) => {
            this.player.name = name || "Herói";
            this.chooseRace();
        });
    }

    chooseRace() {
        UI.clearGameText();
        UI.addGameText("Escolha sua raça:");
        UI.addGameText("1 - Humano   (+5 Vida, +2 Ataque) - Adaptáveis e determinados");
        UI.addGameText("2 - Elfo     (+10 Mana, +3 Ataque) - Seres guardiões do Éter. Possuem grande afinidade com magia");
        UI.addGameText("3 - Demônio  (+8 Vida, +2 Poder Mágico) - Criaturas desconhecidas com conhecimentos antigo do Éter");
        UI.showChoices([
            { text: "Humano", action: () => { this.player.race = 'Humano'; this.chooseClass(); } },
            { text: "Elfo", action: () => { this.player.race = 'Elfo'; this.chooseClass(); } },
            { text: "Demônio", action: () => { this.player.race = 'Demônio'; this.chooseClass(); } }
        ]);
    }

    chooseClass() {
        UI.clearGameText();
        UI.addGameText(`Raça: ${this.player.race}`);
        UI.addGameText("\nEscolha sua classe:");
        UI.addGameText("1 - Cavaleiro Arcano (Vida 120, Atq 14, PoderMágico 6) -  Especialista em combate corpo a corpo utilizando armas encantadas.");
        UI.addGameText("2 - Feiticeiro (Vida 90, Atq 10, PoderMágico 12) - Especialista em magias ofensivas e controle elemental.");
        UI.addGameText("3 - Invocador (Vida 100, Atq 12, PoderMágico 9) - Utiliza espíritos e criaturas mágicas para auxiliar nas batalhas.");
        UI.showChoices([
            { text: "Cavaleiro Arcano", action: () => { this.player.class = 'Cavaleiro Arcano'; this.chooseTome(); } },
            { text: "Feiticeiro", action: () => { this.player.class = 'Feiticeiro'; this.chooseTome(); } },
            { text: "Invocador", action: () => { this.player.class = 'Invocador'; this.chooseTome(); } }
        ]);
    }

    chooseTome() {
        UI.clearGameText();
        UI.addGameText(`Raça: ${this.player.race} | Classe: ${this.player.class}`);
        UI.addGameText("\nEscolha o Tomo Arcano:");
        UI.addGameText("1 - Fogo    (+5 PoderMágico, Labareda Arcana - Lança uma explosão de fogo que queima o inimigo)");
        UI.addGameText("2 - Água    (+10 Mana, Escudo de Ondas - Invoca um escudo que protege durante um turno)");
        UI.addGameText("3 - Terra   (+10 Vida, +2 Atq, Raiz Aprisionante - Invoca uma raiz que prende o inimigo no chão)");
        UI.addGameText("4 - Vento   (+3 Atq, Lâmina Cortante - Atacar com uma forte lâmina de vento)");
        UI.addGameText("5 - Luz     (+5 Vida, +5 Mana, +2 PoderMágico, Fulgor Curativo - recupera sua vida utilizando da graça da Luz)");
        UI.addGameText("6 - Trevas  (+8 PoderMágico, -10 Vida, Sombra Devoradora - Lança uma Sombra que devora o inimigo porém você sofre para controlar )");
        UI.showChoices([
            { text: "Fogo", action: () => { this.player.tome = 'Tomo do Fogo'; this.finishCharacterCreation(); } },
            { text: "Água", action: () => { this.player.tome = 'Tomo da Água'; this.finishCharacterCreation(); } },
            { text: "Terra", action: () => { this.player.tome = 'Tomo da Terra'; this.finishCharacterCreation(); } },
            { text: "Vento", action: () => { this.player.tome = 'Tomo do Vento'; this.finishCharacterCreation(); } },
            { text: "Luz", action: () => { this.player.tome = 'Tomo da Luz'; this.finishCharacterCreation(); } },
            { text: "Trevas", action: () => { this.player.tome = 'Tomo das Trevas'; this.finishCharacterCreation(); } }
        ]);
    }

    finishCharacterCreation() {
        this.player.applyInitialAttributes();
        this.player.initializeRelic();
        UI.clearGameText();
        UI.addGameText("══════════ PERSONAGEM CRIADO ══════════");
        UI.addGameText(`Nome: ${this.player.name}`);
        UI.addGameText(`Raça: ${this.player.race} | Classe: ${this.player.class}`);
        UI.addGameText(`Tomo: ${this.player.tome} | Relíquia: ${this.player.relicName}`);
        UI.addGameText(`Vida: ${this.player.maxLife} | Mana: ${this.player.maxMana}`);
        UI.addGameText(`Ataque: ${this.player.attack} | Poder Mágico: ${this.player.magicalPower}`);
        UI.updateHUD(this.player);
        UI.showChoices([{ text: "Iniciar Aventura", action: () => this.gameLoop() }]);
    }

    // ========== LOOP PRINCIPAL ==========
    gameLoop() {
        if (!this.gameRunning) return;
        UI.updateHUD(this.player);
        this.showRoomInfo();
    }

    showRoomInfo() {
        UI.clearGameText();
        const roomName = this.rooms[this.currentRoom];
        const recLevel = this.roomRecommendedLevel[this.currentRoom];
        const desc = this.roomDescriptions[this.currentRoom];
        const explored = this.roomExploration[this.currentRoom];

        UI.addGameText(`Local: ${roomName} (Nível recomendado: ${recLevel})`);
        UI.addGameText(`Explorado: ${explored}%`);
        UI.addGameText(desc);

        if (this.roomHasChest[this.currentRoom]) {
            UI.addGameText("Há um baú trancado nesta área. Use uma Chave Antiga para abri-lo.");
        }

        let completed = 0;
        for (let i = 0; i < 9; i++) if (this.roomMiniBossDefeated[i]) completed++;
        UI.addGameText(`\nProgresso da jornada: [${'█'.repeat(completed)}${'░'.repeat(9 - completed)}] ${completed}/9`);

        this.showMainMenu();
    }

    showMainMenu() {
        const choices = [
            { text: "Explorar a área", action: () => this.exploreArea() }
        ];
        if (this.roomHasChest[this.currentRoom] && this.inventory.items.includes('Chave Antiga')) {
            choices.push({ text: "Abrir baú com Chave Antiga", action: () => this.openChest() });
        } else if (this.roomMiniBossDefeated[this.currentRoom] && this.currentRoom < 9) {
            choices.push({ text: "Avançar para próxima área", action: () => this.advanceRoom() });
        }
        choices.push({ text: "Ver inventário", action: () => this.showInventory() });
        choices.push({ text: "Descansar", action: () => this.rest() });
        choices.push({ text: "Sair do jogo", action: () => this.quitGame() });

        UI.showChoices(choices);
    }

    // ========== EXPLORAÇÃO ==========
    exploreArea() {
        UI.clearGameText();
        
        if (this.currentRoom === 9) {
            if (!this.roomMiniBossDefeated[9]) {
                UI.addGameText("Você sente a presença de Nocthar. Não há como evitar o confronto final!");
                UI.showChoices([{ text: "Enfrentar", action: () => this.startMiniBossFight() }]);
            } else {
                UI.addGameText("Nocthar já foi derrotado. Você completou sua jornada!");
                UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
            }
            return;
        }

        const wasFullyExplored = this.roomExploration[this.currentRoom] >= 100;
        if (!wasFullyExplored) {
            const progress = Math.floor(Math.random() * 16) + 15;
            this.roomExploration[this.currentRoom] = Math.min(this.roomExploration[this.currentRoom] + progress, 100);
            UI.addGameText(`Explorando ${this.rooms[this.currentRoom]}...`);
            UI.addGameText(`Progresso: +${progress}% (Total: ${this.roomExploration[this.currentRoom]}%)`);
        } else {
            UI.addGameText("Área já completamente explorada. Continue farmando ou avance.");
        }

        if (this.roomExploration[this.currentRoom] >= 100 && !this.roomMiniBossDefeated[this.currentRoom]) {
            UI.addGameText("\nA área está completamente explorada!");
            const bossName = MINIBOSS_DATA.names[this.currentRoom];
            UI.addGameText(`${bossName} aparecerá para o confronto final desta área!`);
            UI.showChoices([{ text: "Enfrentar", action: () => this.startMiniBossFight() }]);
            return;
        }

        const dice = Math.random() * 100;
        if (dice <= 45) {
            this.startNormalCombat();
        } else if (dice <= 70) {
            const event = this.eventSystem.triggerRandomEvent();
            this.handleEvent(event);
        } else if (dice <= 92) {
            if (!this.roomHasChest[this.currentRoom]) {
                this.roomHasChest[this.currentRoom] = true;
                UI.addGameText("\nVocê encontra um baú trancado! Ele foi registrado.");
                UI.addGameText("Volte com uma Chave Antiga para abri-lo.");
                UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
            } else {
                const event = this.eventSystem.triggerRandomEvent();
                this.handleEvent(event);
            }
        } else if (dice <= 98) {
            const added = this.inventory.addItem('Chave Antiga');
            UI.addGameText("\nVocê encontrou uma Chave Antiga em um canto escuro!" + (added ? '' : ' (Inventário cheio!)'));
            UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
        } else {
            this.player.life = Math.min(this.player.life + 30, this.player.maxLife);
            UI.addGameText("\nO chão sob seus pés treme levemente. Uma fenda se abre, liberando uma coluna de luz azulada.");
            UI.addGameText("O Éter puro jorra como uma fonte, banhando você em energia curativa! +30 Vida.");
            UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
        }
    }

    handleEvent(event) {
        if (event.msg) UI.addGameText(event.msg);
        if (event.choices) {
            UI.showChoices(event.choices.map(c => ({
                text: c.text,
                action: () => {
                    const result = c.action();
                    UI.addGameText(result);
                    UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
                }
            })));
        } else if (event.action) {
            const result = event.action();
            UI.addGameText(result);
            UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
        }
    }

    // ========== COMBATE ==========
    startNormalCombat() {
        const enemy = this.battleSystem.startCombat(this.currentRoom);
        this.battleSystem.player.tomeUsesThisRoom = this.tomeUsesThisRoom;
        this.battleSystem.player.classUsesThisRoom = this.classUsesThisRoom;
        UI.clearGameText();
        UI.addGameText(`Um ${enemy.name} apareceu! Vida: ${enemy.life} | Ataque: ${enemy.attack}`);
        UI.addGameText(`Seu Tomo: ${this.player.tome} | Mana: ${this.player.mana}/${this.player.maxMana}`);
        this.combatLoop(false);
    }

    startMiniBossFight() {
        const enemy = this.battleSystem.startMiniBossFight(this.currentRoom);
        this.battleSystem.player.tomeUsesThisRoom = this.tomeUsesThisRoom;
        this.battleSystem.player.classUsesThisRoom = this.classUsesThisRoom;

        const monologues = {
            0: "O Instrutor Corrompido brande sua espada: 'Você acha que pode salvar a Academia? Ela já está morta!'",
            1: "A Dríade Amaldiçoada geme: 'A floresta morre... e você também morrerá!'",
            2: "O Golem de Cristal ruge: 'Os cristais não brilham mais... e você não sairá daqui!'",
            3: "O Capitão Caído murmura: 'Nivalis caiu... e você cairá também.'",
            4: "Sir Aldric Corrompido sussurra: 'Eu já fui como você... heróico. Veja no que me tornei.'",
            5: "A Bruxa Morgana ri: 'Nocthar tinha razão. A magia só traz destruição!'",
            6: "O Dragão de Cinzas ruge: 'Você não passará! A Biblioteca está protegida!'",
            7: "O Bibliotecário Fantasma ecoa: 'O conhecimento proibido... tem um preço.'",
            8: "A Rainha Sombria lamenta: 'Nocthar me prometeu poder... e me tornou isto.'",
            9: "Nocthar se vira lentamente. 'Você chegou longe. Mas me diga: você sabe por que estou fazendo isso?'\n'Eu vi a magia destruir tudo que amei. Minha esposa, minha filha... consumidas pelo Éter.'\n'Os Tomos não são presentes. São maldições. E eu vou acabar com isso. Para sempre.'"
        };
        UI.clearGameText();
        UI.addGameText(monologues[this.currentRoom] || "O boss aparece!");
        UI.addGameText(`\n${enemy.name} se prepara para lutar! Vida: ${enemy.life} | Ataque: ${enemy.attack}`);
        UI.addGameText(`Seu Tomo: ${this.player.tome} | Mana: ${this.player.mana}/${this.player.maxMana}`);
        this.combatLoop(true);
    }

    combatLoop(isBoss) {
        if (this.battleSystem.isEnemyDead()) {
            this.handleEnemyDefeated(isBoss);
            return;
        }
        if (this.battleSystem.isPlayerDead()) {
            UI.addGameText("\nVocê foi derrotado...");
            UI.showChoices([{ text: "Fim de jogo", action: () => { this.gameRunning = false; UI.clearChoices(); } }]);
            return;
        }

        this.battleSystem.updateEffects();
        const e = this.battleSystem.enemy;
        const p = this.player;

        UI.addGameText(`\n${e.name}: ${e.life} HP | Sua Vida: ${p.life}/${p.maxLife} | Mana: ${p.mana}/${p.maxMana}`);
        const choices = [
            { text: "Atacar", action: () => this.executeCombatAction('attack') },
            { text: "Habilidade do Tomo (10 Mana)", action: () => this.executeCombatAction('tome') },
            { text: "Habilidade de Classe (8 Mana)", action: () => this.showClassAbilities() },
            { text: "Defender", action: () => this.executeCombatAction('defend') },
            { text: "Usar Item", action: () => this.showCombatItems() }
        ];
        UI.showChoices(choices);
    }

    showClassAbilities() {
        const p = this.player;
        UI.clearChoices();
        UI.addGameText("Escolha a habilidade:");
        const choices = [];
        switch (p.class) {
            case 'Cavaleiro Arcano':
                choices.push({ text: "Golpe Pesado", action: () => this.executeCombatAction('class', '1') });
                choices.push({ text: "Ataque Duplo", action: () => this.executeCombatAction('class', '2') });
                choices.push({ text: "Investida", action: () => this.executeCombatAction('class', '3') });
                if (p.level >= 5) choices.push({ text: "Lâmina Arcana", action: () => this.executeCombatAction('class', '4') });
                break;
            case 'Feiticeiro':
                choices.push({ text: "Bola de Fogo", action: () => this.executeCombatAction('class', '1') });
                choices.push({ text: "Raio Arcano", action: () => this.executeCombatAction('class', '2') });
                choices.push({ text: "Tempestade", action: () => this.executeCombatAction('class', '3') });
                if (p.level >= 5) choices.push({ text: "Meteoro Arcano", action: () => this.executeCombatAction('class', '4') });
                break;
            case 'Invocador':
                choices.push({ text: "Lobo Espiritual", action: () => this.executeCombatAction('class', '1') });
                choices.push({ text: "Escudo Espiritual", action: () => this.executeCombatAction('class', '2') });
                choices.push({ text: "Explosão Astral", action: () => this.executeCombatAction('class', '3') });
                if (p.level >= 5) choices.push({ text: "Avatar Espiritual", action: () => this.executeCombatAction('class', '4') });
                break;
        }
        choices.push({ text: "Voltar", action: () => this.combatLoop(this.battleSystem.isBoss) });
        UI.showChoices(choices);
    }

    showCombatItems() {
        const combatItems = this.inventory.items
            .map((item, i) => ({ item, i }))
            .filter(x => Inventory.isCombatItem(x.item));
        if (combatItems.length === 0) {
            UI.addGameText("Nenhum item de combate.");
            this.combatLoop(this.battleSystem.isBoss);
            return;
        }
        UI.clearChoices();
        UI.addGameText("Itens de combate:");
        const choices = combatItems.map(x => ({
            text: `${x.item} - ${Inventory.getItemDesc(x.item)}`,
            action: () => this.useCombatItem(x.i)
        }));
        choices.push({ text: "Voltar", action: () => this.combatLoop(this.battleSystem.isBoss) });
        UI.showChoices(choices);
    }

    useCombatItem(index) {
        const item = this.inventory.items[index];
        const msg = this.inventory.useCombatItem(item, this.player, this.battleSystem.state);
        this.inventory.removeItem(index);
        UI.addGameText(msg);
        this.combatLoop(this.battleSystem.isBoss);
    }

    executeCombatAction(action, choice = null) {
        const result = this.battleSystem.processAction(action, choice);
        if (!result.success) {
            UI.addGameText(result.msg);
            this.combatLoop(this.battleSystem.isBoss);
            return;
        }
        UI.addGameText(result.msg);

        if (this.battleSystem.state.extraAction) {
            this.battleSystem.state.extraAction = false;
            UI.addGameText("\n*** Ação extra do Relógio Arcano! ***");
            this.combatLoop(this.battleSystem.isBoss);
            return;
        }

        const burnMsg = this.battleSystem.applyBurning();
        if (burnMsg) UI.addGameText(burnMsg);

        if (this.battleSystem.isEnemyDead()) {
            this.handleEnemyDefeated(this.battleSystem.isBoss);
            return;
        }

        const enemyMsg = this.battleSystem.enemyTurn();
        UI.addGameText(enemyMsg);

        if (this.battleSystem.isPlayerDead()) {
            UI.addGameText("\nVocê foi derrotado...");
            UI.showChoices([{ text: "Fim de jogo", action: () => { this.gameRunning = false; UI.clearChoices(); } }]);
            return;
        }

        this.combatLoop(this.battleSystem.isBoss);
    }

    handleEnemyDefeated(isBoss) {
        const e = this.battleSystem.enemy;
        UI.addGameText(`\nVocê derrotou ${e.name}!`);
        
        // Ganha XP com callback para mostrar bônus
        this.player.gainXP(e.xpReward, () => {
            if (this.player.level < 15 && this.player.xp >= XP_TABLE[this.player.level]) {
                // Não faz nada aqui, o levelUp já foi chamado dentro do loop do gainXP
            }
        });

        if (!isBoss) {
            const key = this.battleSystem.dropKey();
            if (key) {
                const added = this.inventory.addItem(key);
                if (added) UI.addGameText("O inimigo dropou uma Chave Antiga!");
            }
        }

        this.tomeUsesThisRoom = this.battleSystem.player.tomeUsesThisRoom;
        this.classUsesThisRoom = this.battleSystem.player.classUsesThisRoom;

        if (isBoss && this.currentRoom === 9) {
            this.defeatedNocthar = true;
            this.gameRunning = false;
            this.showFinalChoice();
            return;
        } else if (isBoss) {
            this.roomMiniBossDefeated[this.currentRoom] = true;
            UI.addGameText("Você pode agora avançar para a próxima área!");
        }

        // Se subiu de nível, mostra bônus antes de voltar
        if (this.player.xp === 0 && this.player.level > 1) {
            this.showLevelUpBonus();
        } else {
            UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
        }
    }

    showLevelUpBonus() {
        UI.clearGameText();
        UI.addGameText(`*** NÍVEL ${this.player.level}! ***`);
        if (this.player.relicEvolutionStage > 0) {
            UI.addGameText(`${this.player.relicName} → Estágio ${this.player.relicEvolutionStage}!`);
        }
        if (this.player.level >= 15) {
            UI.addGameText("*** DESPERTAR SUPREMO! ***");
            UI.addGameText("Vida e Mana completamente restauradas!");
            UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
            return;
        }
        UI.addGameText("\nEscolha um bônus:");
        UI.showChoices([
            { text: "+2 Ataque", action: () => {
                this.player.attack += 2;
                UI.addGameText("Ataque aumentado! Vida e Mana restauradas!");
                UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
            }},
            { text: "+5 Mana Máximo", action: () => {
                this.player.maxMana += 5;
                this.player.mana += 5;
                UI.addGameText("Mana aumentada! Vida e Mana restauradas!");
                UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
            }}
        ]);
    }

    // ========== INVENTÁRIO ==========
    showInventory() {
        UI.toggleInventory(true);
        UI.updateInventory(this.inventory, this.player);
        UI.clearChoices();
        const choices = [];
        if (this.inventory.items.length > 0) {
            this.inventory.items.forEach((item, i) => {
                choices.push({ text: `Usar: ${item}`, action: () => this.useInventoryItem(i) });
            });
        }
        choices.push({ text: "Gerenciar Fragmentos", action: () => this.manageFragments() });
        choices.push({ text: "Fechar inventário", action: () => { UI.toggleInventory(false); this.gameLoop(); } });
        UI.showChoices(choices);
        document.getElementById('close-inventory').onclick = () => { UI.toggleInventory(false); this.gameLoop(); };
    }

    useInventoryItem(index) {
        const item = this.inventory.items[index];
        if (item === 'Chave Antiga') {
            UI.addGameText("Guarde a Chave Antiga para abrir baús ao explorar.");
            this.showInventory();
            return;
        }
        if (Inventory.isCombatItem(item) && item !== 'Página Perdida' && item !== 'Pedra do Eco' && item !== 'Fragmento de Éter' && item !== 'Elixir de Vida' && item !== 'Essência Dracônica') {
            UI.addGameText("Este item só pode ser usado em combate.");
            this.showInventory();
            return;
        }
        const msg = this.inventory.useFreeItem(item, this.player);
        this.inventory.removeItem(index);
        UI.addGameText(msg);
        UI.updateInventory(this.inventory, this.player);
        this.showInventory();
    }

   manageFragments() {
    UI.clearGameText();
    UI.addGameText("=== FRAGMENTOS DE RELÍQUIA ===");
    UI.addGameText("");
    UI.addGameText("Equipados (máx. 3):");
    if (this.player.equippedFragments.length === 0) {
        UI.addGameText("  Nenhum fragmento equipado.");
    } else {
        this.player.equippedFragments.forEach((f, i) => {
            UI.addGameText(`  ${i + 1}. ${f}`);
        });
    }
    UI.addGameText("");
    UI.addGameText(`Disponíveis (${this.player.relicFragments.length}):`);
    if (this.player.relicFragments.length === 0) {
        UI.addGameText("  Nenhum fragmento disponível.");
    } else {
        this.player.relicFragments.forEach((f, i) => {
            UI.addGameText(`  ${i + 1}. ${f}`);
        });
    }

    const choices = [];
    
    // Opção de equipar (se tiver fragmentos disponíveis e menos de 3 equipados)
    if (this.player.relicFragments.length > 0 && this.player.equippedFragments.length < 3) {
        choices.push({ text: "Equipar um fragmento", action: () => this.equipFragment() });
    } else if (this.player.equippedFragments.length >= 3) {
        UI.addGameText("\nVocê já atingiu o limite de 3 fragmentos equipados.");
    }
    
    // Opção de remover (se tiver fragmentos equipados)
    if (this.player.equippedFragments.length > 0) {
        choices.push({ text: "Remover um fragmento equipado", action: () => this.unequipFragment() });
    }
    
    choices.push({ text: "Voltar ao inventário", action: () => this.showInventory() });
    UI.showChoices(choices);
}

equipFragment() {
    if (this.player.relicFragments.length === 0) {
        UI.addGameText("Nenhum fragmento disponível para equipar.");
        this.manageFragments();
        return;
    }
    if (this.player.equippedFragments.length >= 3) {
        UI.addGameText("Você já tem 3 fragmentos equipados. Remova um primeiro.");
        this.manageFragments();
        return;
    }
    
    UI.clearGameText();
    UI.addGameText("Escolha um fragmento para equipar:");
    const choices = this.player.relicFragments.map((f, i) => ({
        text: f,
        action: () => {
            const fragment = this.player.relicFragments[i];
            // Remove do array de disponíveis
            this.player.relicFragments.splice(i, 1);
            // Adiciona aos equipados
            this.player.equippedFragments.push(fragment);
            UI.addGameText(`${fragment} equipado com sucesso!`);
            UI.addGameText("Seus status foram atualizados.");
            UI.updateHUD(this.player);
            this.manageFragments();
        }
    }));
    choices.push({ text: "Cancelar", action: () => this.manageFragments() });
    UI.showChoices(choices);
}

unequipFragment() {
    if (this.player.equippedFragments.length === 0) {
        UI.addGameText("Nenhum fragmento equipado para remover.");
        this.manageFragments();
        return;
    }
    
    UI.clearGameText();
    UI.addGameText("Escolha um fragmento para remover:");
    const choices = this.player.equippedFragments.map((f, i) => ({
        text: f,
        action: () => {
            const fragment = this.player.equippedFragments[i];
            // Remove dos equipados
            this.player.equippedFragments.splice(i, 1);
            // Adiciona de volta aos disponíveis
            this.player.relicFragments.push(fragment);
            UI.addGameText(`${fragment} removido.`);
            UI.addGameText("Seus status foram atualizados.");
            UI.updateHUD(this.player);
            this.manageFragments();
        }
    }));
    choices.push({ text: "Cancelar", action: () => this.manageFragments() });
    UI.showChoices(choices);
}
    openChest() {
        const idx = this.inventory.items.indexOf('Chave Antiga');
        if (idx >= 0) this.inventory.removeItem(idx);
        const content = this.inventory.generateChestContent();
        UI.addGameText(`\nVocê usou a Chave Antiga! O baú contém: ${content}!`);
        if (content.includes('Fragmento')) {
            this.player.relicFragments.push(content);
            UI.addGameText("Fragmento adicionado à coleção. Equipe-o no menu de Fragmentos.");
        } else {
            this.inventory.addItem(content);
            UI.addGameText("Item adicionado ao inventário.");
        }
        this.roomHasChest[this.currentRoom] = false;
        UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
    }

    advanceRoom() {
        this.currentRoom++;
        this.tomeUsesThisRoom = 0;
        this.classUsesThisRoom = 0;
        UI.clearGameText();
        UI.addGameText(`Você avança para ${this.rooms[this.currentRoom]}!`);
        UI.addGameText(this.roomDescriptions[this.currentRoom]);
        UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
    }

    rest() {
        if (this.roomRested[this.currentRoom]) {
            UI.addGameText("Você já descansou nesta área.");
            UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
            return;
        }
        const healV = Math.floor(this.player.maxLife * 0.35);
        const healM = Math.floor(this.player.maxMana * 0.35);
        this.player.life = Math.min(this.player.life + healV, this.player.maxLife);
        this.player.mana = Math.min(this.player.mana + healM, this.player.maxMana);
        this.roomRested[this.currentRoom] = true;
        UI.addGameText(`Descansou. +${healV} Vida, +${healM} Mana.`);
        if (Math.random() < 0.3) {
            UI.addGameText("Mas você foi emboscado durante o descanso!");
            this.startNormalCombat();
        } else {
            UI.showChoices([{ text: "Continuar", action: () => this.gameLoop() }]);
        }
    }

    quitGame() {
        this.gameRunning = false;
        UI.clearGameText();
        UI.addGameText("Até a próxima aventura!");
        UI.clearChoices();
    }

    // ========== FINAIS ==========
    showFinalChoice() {
        UI.clearGameText();
        UI.addGameText("══════════ O ÚLTIMO CONFRONTO ══════════");
        UI.addGameText("Nocthar cai de joelhos, o Núcleo do Éter pulsando à sua frente.");
        UI.addGameText("Lágrimas escorrem pelo rosto do velho arquivista.");
        UI.addGameText("");
        UI.addGameText("'Eu só queria proteger o mundo...' ele sussurra.");
        UI.addGameText("'Minha esposa, Elara. Minha filha, Lyanna. Consumidas pelo Éter.'");
        UI.addGameText("'Os Tomos Arcanos não são dádivas. São maldições.'");
        UI.addGameText("");
        UI.addGameText("O Núcleo do Éter pulsa diante de você, oferecendo poder infinito.");
        UI.addGameText("Nocthar ergue os olhos: 'Você... ainda pode escolher.'");
        UI.addGameText("");
        UI.addGameText("O destino de Aetheris está em suas mãos.");
        UI.showChoices([
            { text: "Restaurar o Éter (Final Bom)", action: () => this.ending('good') },
            { text: "Destruir os Tomos (Final Neutro)", action: () => this.ending('neutral') },
            { text: "Absorver o Núcleo (Final Secreto)", action: () => this.ending('secret') }
        ]);
    }

    ending(type) {
        UI.clearGameText();
        if (type === 'good') {
            UI.addGameText("Você estende as mãos sobre o Núcleo do Éter e canaliza sua energia.");
            UI.addGameText("Em vez de absorvê-la, você a redistribui. O Éter flui novamente,");
            UI.addGameText("não como antes — descontrolado — mas como uma força equilibrada.");
            UI.addGameText("");
            UI.addGameText("Nocthar observa, incrédulo. 'Você... conseguiu? Sem sacrificar ninguém?'");
            UI.addGameText("Você assente. 'A magia não é boa nem má, Nocthar. Depende de quem a usa.'");
            UI.addGameText("");
            UI.addGameText("Os reinos se reerguem. A Academia Arcana reabre suas portas.");
            UI.addGameText("A Floresta de Sylvaris floresce novamente.");
            UI.addGameText("Nivalis se torna um centro de conhecimento, não de exploração.");
            if (this.player.choicesMade >= 3) {
                UI.addGameText("Suas escolhas bondosas inspiraram o mundo. Você é lembrado como o Guardião Compassivo.");
                UI.addGameText("Nocthar, redimido, torna-se seu conselheiro.");
            }
            UI.addGameText("\n=== FIM: Guardião do Éter ===");
        } else if (type === 'neutral') {
            UI.addGameText("Você segura a mão de Nocthar. 'Vamos acabar com isso. Juntos.'");
            UI.addGameText("O velho arquivista sorri pela primeira vez em décadas.");
            UI.addGameText("");
            UI.addGameText("Ambos canalizam o poder restante para destruir os Tomos Arcanos.");
            UI.addGameText("Um por um, os livros amaldiçoados se desfazem em cinzas.");
            UI.addGameText("A magia desaparece do mundo, mas a paz retorna.");
            UI.addGameText("");
            UI.addGameText("Uma nova era de tecnologia e razão começa.");
            if (this.player.choicesMade <= 0) {
                UI.addGameText("Nocthar lhe diz: 'Você entendeu minha dor. Obrigado.'");
            } else {
                UI.addGameText("Nocthar se sacrifica para selar o ritual. Suas últimas palavras:");
                UI.addGameText("'Cuide deste mundo. Ele merece mais do que eu pude dar.'");
            }
            UI.addGameText("\n=== FIM: Nova Era ===");
        } else {
            UI.addGameText("Você ignora as palavras de Nocthar. O poder do Núcleo é tentador demais.");
            UI.addGameText("Você estende a mão e absorve toda a energia do Éter para dentro de si.");
            UI.addGameText("");
            UI.addGameText("Nocthar grita: 'NÃO! Você vai se tornar igual a...'");
            UI.addGameText("Mas é tarde. O poder corre em suas veias como fogo líquido.");
            UI.addGameText("Você se torna onipresente. Onipotente. Eterno.");
            if (this.player.choicesMade < 0) {
                UI.addGameText("As escolhas sombrias o corromperam. Você é um tirano imortal.");
            } else {
                UI.addGameText("Você governa com sabedoria. Os reinos prosperam sob seu comando.");
            }
            UI.addGameText("\n=== FIM: Arquimago Supremo ===");
        }
        UI.addGameText("\nObrigado por jogar Chronicles of Aetheris!");
        UI.clearChoices();
    }
}