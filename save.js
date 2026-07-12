// save.js - Sistema de salvamento e carregamento (básico)

const SaveManager = {
    // Salva o estado do jogo no localStorage
    saveGame(state) {
        try {
            const data = JSON.stringify(state);
            localStorage.setItem('chronicles_of_aetheris_save', data);
            return true;
        } catch (e) {
            return false;
        }
    },

    // Carrega o estado do jogo
    loadGame() {
        try {
            const data = localStorage.getItem('chronicles_of_aetheris_save');
            if (data) return JSON.parse(data);
            return null;
        } catch (e) {
            return null;
        }
    },

    // Remove o save
    deleteSave() {
        localStorage.removeItem('chronicles_of_aetheris_save');
    },

    // Verifica se existe save
    hasSave() {
        return localStorage.getItem('chronicles_of_aetheris_save') !== null;
    }
};