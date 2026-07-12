// events.js - Eventos aleatórios e NPCs

class EventSystem {
    constructor(player, inventory) {
        this.player = player;
        this.inventory = inventory;
    }

    // Evento aleatório normal
    triggerRandomEvent() {
        const ev = Math.floor(Math.random() * 5) + 1;
        switch (ev) {
            case 1:
                return {
                    msg: "\nÀ beira do caminho, um viajante está caído, com roupas rasgadas e marcas de garras.\nEle precisa de 10 de Mana para estancar o sangramento com um feitiço básico.",
                    choices: [
                        { text: "Ajudar (gasta 10 Mana)", action: () => {
                            if (this.player.mana >= 10) {
                                this.player.mana -= 10;
                                this.player.choicesMade++;
                                const added = this.inventory.addItem('Elixir de Vida');
                                return "Você canaliza seu Éter para curar o viajante. Ele lhe entrega um Elixir de Vida." + (added ? '' : ' (Inventário cheio!)');
                            }
                            return "Mana insuficiente! Você não pôde ajudar.";
                        }},
                        { text: "Seguir em frente", action: () => {
                            this.player.choicesMade--;
                            return "Você ignora o pedido e segue em frente. O peso da indiferença aperta seu peito.";
                        }}
                    ]
                };
            case 2:
                return {
                    msg: "\nO ar ao seu redor começa a brilhar. Partículas de Éter dançam como vaga-lumes.\nVocê sente o conhecimento de gerações fluindo em sua mente. +15 Mana.",
                    action: () => {
                        this.player.mana = Math.min(this.player.mana + 15, this.player.maxMana);
                        return "Mana restaurada.";
                    }
                };
            case 3:
                return {
                    msg: "\nEntre as ruínas, você encontra um altar circular de pedra negra.\nA energia residual do altar revitaliza seu corpo. +25 Vida.",
                    action: () => {
                        this.player.life = Math.min(this.player.life + 25, this.player.maxLife);
                        return "Vida restaurada.";
                    }
                };
            case 4:
                return {
                    msg: "\nUma fogueira solitária ilumina uma pequena clareira. Ao lado dela, um velho eremita.\n'Conheci Nocthar quando ele ainda sorria.'\nO eremita pede um pouco de Mana para aquecer sua poção.",
                    choices: [
                        { text: "Ajudar (gasta 5 Mana)", action: () => {
                            if (this.player.mana >= 5) {
                                this.player.mana -= 5;
                                this.player.choicesMade++;
                                const added = this.inventory.addItem('Chave Antiga');
                                return "Ele sorri, grato. 'Tome esta Chave Antiga.'" + (added ? '' : ' (Inventário cheio!)');
                            }
                            return "Mana insuficiente...";
                        }},
                        { text: "Recusar", action: () => {
                            this.player.choicesMade--;
                            return "Você recusa. O eremita apenas acena com a cabeça, resignado.";
                        }}
                    ]
                };
            case 5:
                return {
                    msg: "\nA temperatura cai abruptamente. Uma silhueta escura se materializa: Nocthar, em forma espectral.\n'Você carrega um Tomo. Sente o peso dele? A fome dele?'",
                    choices: [
                        { text: "Encontrarei outro caminho", action: () => {
                            this.player.choicesMade++;
                            return "Nocthar some. 'Então nos encontraremos no Núcleo.'";
                        }},
                        { text: "Talvez você tenha razão", action: () => {
                            this.player.choicesMade--;
                            return "Nocthar assente lentamente. 'Talvez você seja o primeiro a entender.'";
                        }}
                    ]
                };
        }
    }

    // NPC específico da sala
    triggerRoomNPC(room) {
        const npcs = {
            0: {
                msg: "\nUm velho mago se aproxima: 'Sou Kael, o último mestre desta Academia.'\n'Nocthar foi meu aluno mais brilhante... até o Éter levar sua família.'\nEle precisa de 5 de Mana para um feitiço de cura.",
                choices: [
                    { text: "Ajudar (gasta 5 Mana)", action: () => {
                        if (this.player.mana >= 5) {
                            this.player.mana -= 5;
                            this.player.choicesMade++;
                            const added = this.inventory.addItem('Elixir de Vida');
                            return "Kael sorri: 'Obrigado. Tome este Elixir de Vida como gratidão.'" + (added ? '' : ' (Inventário cheio!)');
                        }
                        return "Mana insuficiente... Kael entende e segue seu caminho.";
                    }},
                    { text: "Recusar", action: () => "Você recusa. Kael abaixa a cabeça e se afasta." }
                ]
            },
            1: {
                msg: "\nA dríade Elara surge das árvores: 'A floresta está morrendo...'\n'Preciso de 8 de Mana para purificar uma nascente corrompida.'",
                choices: [
                    { text: "Ajudar (gasta 8 Mana)", action: () => {
                        if (this.player.mana >= 8) {
                            this.player.mana -= 8;
                            this.player.choicesMade++;
                            let msg = "Elara agradece: 'Que a natureza lhe retribua.' Ganhou Fragmento de Éter e Elixir de Vida.";
                            if (!this.inventory.addItem('Fragmento de Éter')) msg += ' (Fragmento de Éter não coube)';
                            if (!this.inventory.addItem('Elixir de Vida')) msg += ' (Elixir de Vida não coube)';
                            return msg;
                        }
                        return "Mana insuficiente... Elara suspira e desaparece.";
                    }},
                    { text: "Recusar", action: () => "Elara fecha os olhos em silêncio." }
                ]
            },
            // ... (outras salas seguem o mesmo padrão)
            2: {
                msg: "\nO ferreiro Durin está preso sob escombros: 'Preciso de 10 de Mana para ativar o guindaste!'",
                choices: [
                    { text: "Ajudar (gasta 10 Mana)", action: () => {
                        if (this.player.mana >= 10) {
                            this.player.mana -= 10;
                            this.player.choicesMade++;
                            this.inventory.addItem('Cristal Arcano');
                            this.inventory.addItem('Chave Antiga');
                            return "Durin lhe entrega um Cristal Arcano e uma Chave Antiga.";
                        }
                        return "Mana insuficiente... Durin permanece preso.";
                    }},
                    { text: "Recusar", action: () => "Você segue em frente." }
                ]
            },
          3: {
    msg: "\nLady Seraphina clama por justiça: 'Os rebeldes feriram meus guardas!'\n'Preciso de 12 de Mana para curá-los.'",
    choices: [
        { text: "Ajudar (gasta 12 Mana)", action: () => {
            if (this.player.mana >= 12) {
                this.player.mana -= 12;
                this.player.choicesMade++;
                let msg = "Seraphina agradece: 'Nivalis não esquecerá.' Ganhou Elixir de Vida e Página Perdida.";
                if (!this.inventory.addItem('Elixir de Vida')) msg += ' (Elixir de Vida não coube)';
                if (!this.inventory.addItem('Página Perdida')) msg += ' (Página Perdida não coube)';
                return msg;
            }
            return "Mana insuficiente...";
        }},
        { text: "Recusar", action: () => "Você segue em frente." }
    ]
},
4: {
    msg: "\nO espírito de Sir Aldric sussurra: 'Fui corrompido pelo mesmo poder que seduziu Nocthar.'\n'Ajude-me a encontrar paz. 8 de Mana para um ritual de purificação.'",
    choices: [
        { text: "Ajudar (gasta 8 Mana)", action: () => {
            if (this.player.mana >= 8) {
                this.player.mana -= 8;
                this.player.choicesMade++;
                let msg = "Aldric se desvanece em luz: 'Obrigado...' Ganhou Fragmento de Éter e Chave Antiga.";
                if (!this.inventory.addItem('Fragmento de Éter')) msg += ' (Fragmento de Éter não coube)';
                if (!this.inventory.addItem('Chave Antiga')) msg += ' (Chave Antiga não coube)';
                return msg;
            }
            return "Mana insuficiente...";
        }},
        { text: "Recusar", action: () => "Aldric permanece preso." }
    ]
},
5: {
    msg: "\nA bruxa Morgana oferece uma poção: 'Posso lhe dar um Elixir de Vida...'\n'Mas preciso de 6 de Mana para completar a fórmula.'",
    choices: [
        { text: "Aceitar (gasta 6 Mana)", action: () => {
            if (this.player.mana >= 6) {
                this.player.mana -= 6;
                let msg = "Morgana ri: 'Um prazer fazer negócios.' Ganhou Elixir de Vida e Pedra do Eco.";
                if (!this.inventory.addItem('Elixir de Vida')) msg += ' (Elixir de Vida não coube)';
                if (!this.inventory.addItem('Pedra do Eco')) msg += ' (Pedra do Eco não coube)';
                return msg;
            }
            return "Mana insuficiente...";
        }},
        { text: "Recusar", action: () => "Morgana dá de ombros." }
    ]
},
6: {
    msg: "\nO capitão Marcus está encurralado: 'Preciso de 15 de Mana para ativar a barreira!'",
    choices: [
        { text: "Ajudar (gasta 15 Mana)", action: () => {
            if (this.player.mana >= 15) {
                this.player.mana -= 15;
                this.player.choicesMade++;
                let msg = "Marcus saúda você: 'Você é um verdadeiro herói!' Ganhou Cristal Arcano e Chave Antiga.";
                if (!this.inventory.addItem('Cristal Arcano')) msg += ' (Cristal Arcano não coube)';
                if (!this.inventory.addItem('Chave Antiga')) msg += ' (Chave Antiga não coube)';
                return msg;
            }
            return "Mana insuficiente...";
        }},
        { text: "Recusar", action: () => "Marcus continua lutando." }
    ]
},
7: {
    msg: "\nO bibliotecário Alistair flutua entre as estantes: 'O conhecimento tem um preço...'\n'10 de Mana e lhe mostrarei um segredo sobre Nocthar.'",
    choices: [
        { text: "Aceitar (gasta 10 Mana)", action: () => {
            if (this.player.mana >= 10) {
                this.player.mana -= 10;
                this.player.choicesMade++;
                let msg = "Alistair revela: 'Nocthar não quer destruir o mundo. Ele quer destruir os Tomos. Mas sem o Éter, o mundo morrerá.' Ganhou Página Perdida.";
                if (!this.inventory.addItem('Página Perdida')) msg += ' (Página Perdida não coube)';
                return msg;
            }
            return "Mana insuficiente...";
        }},
        { text: "Recusar", action: () => "Alistair desaparece nas sombras." }
    ]
},
8: {
    msg: "\nA Rainha Sombria geme: 'Eu era humana... antes de Nocthar me transformar nisto.'\n'15 de Mana para quebrar parcialmente a maldição.'",
    choices: [
        { text: "Ajudar (gasta 15 Mana)", action: () => {
            if (this.player.mana >= 15) {
                this.player.mana -= 15;
                this.player.choicesMade++;
                let msg = "A Rainha recupera sua forma humana por um instante: 'Obrigada...' Ela lhe entrega um Elixir de Vida e uma Chave Antiga.";
                if (!this.inventory.addItem('Elixir de Vida')) msg += ' (Elixir de Vida não coube)';
                if (!this.inventory.addItem('Chave Antiga')) msg += ' (Chave Antiga não coube)';
                return msg;
            }
            return "Mana insuficiente...";
        }},
        { text: "Recusar", action: () => "A Rainha Sombria chora em silêncio." }
    ]
}
        };

        return npcs[room] || { msg: "Um viajante desconhecido aparece.", action: () => "Ele segue seu caminho." };
    }
}