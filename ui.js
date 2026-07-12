// ui.js - Interface e atualização da tela

const UI = {
    // Adiciona texto à área de jogo
    addGameText(text) {
        const gameText = document.getElementById('game-text');
        if (gameText) {
            gameText.innerHTML += text.replace(/\n/g, '<br>') + '<br>';
            gameText.scrollTop = gameText.scrollHeight;
        }
    },

    // Limpa a área de jogo
    clearGameText() {
        const gameText = document.getElementById('game-text');
        if (gameText) gameText.innerHTML = '';
    },

    // Mostra botões de escolha
    showChoices(choices, callback) {
        const container = document.getElementById('game-choices');
        container.innerHTML = '';
        choices.forEach((choice, index) => {
            const btn = document.createElement('button');
            btn.textContent = choice.text;
            btn.onclick = () => {
                if (choice.action) {
                    choice.action();
                } else if (callback) {
                    callback(index, choice);
                }
            };
            container.appendChild(btn);
        });
    },

    // Limpa botões
    clearChoices() {
        const container = document.getElementById('game-choices');
        if (container) container.innerHTML = '';
    },

    // Mostra campo de input
    showInput(prompt, callback) {
        const inputArea = document.getElementById('game-input-area');
        const input = document.getElementById('game-input');
        const btn = document.getElementById('game-input-btn');
        inputArea.style.display = 'flex';
        input.placeholder = prompt;
        input.value = '';
        input.focus();

        const handler = () => {
            const value = input.value;
            inputArea.style.display = 'none';
            btn.removeEventListener('click', handler);
            input.removeEventListener('keypress', keyHandler);
            callback(value);
        };

        const keyHandler = (e) => {
            if (e.key === 'Enter') handler();
        };

        btn.addEventListener('click', handler);
        input.addEventListener('keypress', keyHandler);
    },

    // Atualiza o HUD
    updateHUD(player) {
        document.getElementById('player-name-display').textContent = player.name;
        document.getElementById('player-level').textContent = 'Nível ' + player.level;
        document.getElementById('player-race-class').textContent = player.race + ' ' + player.class;
        document.getElementById('player-relic').textContent = player.relicName + ' (Estágio ' + player.relicEvolutionStage + ')';
        document.getElementById('player-tome').textContent = player.tome;
        document.getElementById('stats-display').innerHTML =
            '<div class="stat-row">' +
            '<span class="stat-label">⚔️ Atq: ' + atkValue + '</span>' +
            '<div class="stat-bar-container">' +
            '<div class="stat-bar-fill atk-fill" style="width:' + atkPercent + '%"></div>' +
            '</div>' +
            '</div>' +
            '<div class="stat-row">' +
            '<span class="stat-label">✨ PM: ' + pmValue + '</span>' +
            '<div class="stat-bar-container">' +
            '<div class="stat-bar-fill pm-fill" style="width:' + pmPercent + '%"></div>' +
            '</div>' +
            '</div>';

        // Barras principais
        var hpPercent = (player.life / player.maxLife) * 100;
        var manaPercent = (player.mana / player.maxMana) * 100;
        var xpPercent = player.level >= 15 ? 100 : (player.xp / (XP_TABLE[player.level] || 1)) * 100;

        document.getElementById('hp-bar-fill').style.width = hpPercent + '%';
        document.getElementById('mana-bar-fill').style.width = manaPercent + '%';
        document.getElementById('xp-bar-fill').style.width = xpPercent + '%';

        document.getElementById('hp-text').textContent = player.life + '/' + player.maxLife;
        document.getElementById('mana-text').textContent = player.mana + '/' + player.maxMana;
        document.getElementById('xp-text').textContent = 'XP: ' + player.xp + '/' + (XP_TABLE[Math.min(player.level, 15)] || 0);

        // Ataque e Poder Mágico com barras visuais
        var atkValue = player.getTotalAttack();
        var pmValue = player.getTotalMagicalPower();
        var atkMax = 80;
        var pmMax = 50;
        var atkPercent = Math.min((atkValue / atkMax) * 100, 100);
        var pmPercent = Math.min((pmValue / pmMax) * 100, 100);

        document.getElementById('stats-display').innerHTML =
            '<div class="stat-row">' +
            '<span class="stat-label">⚔️ Atq: ' + atkValue + '</span>' +
            '<div class="stat-bar-container">' +
            '<div class="stat-bar-fill atk-fill" style="width:' + atkPercent + '%"></div>' +
            '</div>' +
            '</div>' +
            '<div class="stat-row">' +
            '<span class="stat-label">✨ PM: ' + pmValue + '</span>' +
            '<div class="stat-bar-container">' +
            '<div class="stat-bar-fill pm-fill" style="width:' + pmPercent + '%"></div>' +
            '</div>' +
            '</div>';
    },

    // Atualiza painel de inventário
    updateInventory(inventory, player) {
        const list = document.getElementById('inventory-list');
        list.innerHTML = '';
        inventory.items.forEach((item, i) => {
            const div = document.createElement('div');
            div.textContent = (i + 1) + '. ' + item + ' - ' + Inventory.getItemDesc(item);
            if (Inventory.isCombatItem(item)) div.classList.add('text-danger');
            list.appendChild(div);
        });

        // Fragmentos
        const eqDiv = document.getElementById('fragment-equipped');
        eqDiv.innerHTML = '<strong>Equipados:</strong><br>' + (player.equippedFragments.length > 0 ? player.equippedFragments.map(f => '• ' + f).join('<br>') : 'Nenhum');
        const ownDiv = document.getElementById('fragment-owned');
        ownDiv.innerHTML = '<strong>Disponíveis:</strong><br>' + (player.relicFragments.length > 0 ? player.relicFragments.map(f => '• ' + f).join('<br>') : 'Nenhum');
    },

    // Mostra/esconde painel de inventário
    toggleInventory(show) {
        document.getElementById('inventory-panel').style.display = show ? 'block' : 'none';
    }
};