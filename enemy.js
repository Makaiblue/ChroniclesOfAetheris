// enemy.js - Dados de inimigos e bosses

// Inimigos normais
const ENEMY_DATA = {
    names: [
        "Lobo Corrompido", "Espírito Perdido", "Golem de Pedra",
        "Cavaleiro Caído", "Aranha Cristalina", "Mago Corrompido",
        "Dragão de Cinzas", "Guardião Arcano", "Arauto do Vazio",
        "Nocthar, o Último Arquivista"
    ],
    baseLife: [25, 35, 45, 55, 50, 60, 110, 130, 160, 380],
    baseAttack: [8, 12, 16, 18, 20, 22, 24, 26, 28, 30],
    xpReward: [15, 22, 32, 40, 36, 45, 70, 90, 120, 800],
    drops: [
        "Fragmento de Éter", "Página Perdida", "Cristal Arcano",
        "Núcleo Rúnico", "Pedra do Eco", "Amuleto do Guardião",
        "Essência Dracônica", "Elixir de Vida", null, null
    ]
};

// Mini-bosses
const MINIBOSS_DATA = {
    names: [
        "Instrutor Corrompido", "Dríade Amaldiçoada", "Golem de Cristal",
        "Capitão da Guarda Caído", "Sir Aldric Corrompido", "Bruxa Morgana (Hostil)",
        "Dragão de Cinzas Jovem", "Bibliotecário Fantasma", "Rainha Sombria",
        "Nocthar, o Último Arquivista"
    ],
    life: [50, 65, 80, 95, 110, 130, 150, 170, 195, 350],
    attack: [14, 18, 22, 26, 30, 32, 36, 40, 42, 45],
    xpReward: [60, 85, 110, 135, 160, 185, 210, 240, 275, 1000]
};

// Inimigos por sala
const ROOM_ENEMIES = {
    0: [0],
    1: [0, 1, 4],
    2: [2, 5],
    3: [3, 5],
    4: [7, 1],
    5: [4, 1, 8],
    6: [3, 6, 7],
    7: [5, 7, 8],
    8: [6, 8],
    9: [9]
};
