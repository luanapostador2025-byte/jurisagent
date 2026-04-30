const db = require('./database');

class ColetaService {
  static async executarColeta() {
    console.log('🚀 Iniciando coleta automática...');
    
    db.prepare(`
      INSERT OR REPLACE INTO config (chave, valor) 
      VALUES ('ultima_coleta', datetime('now'))
    `).run();
    
    console.log('✅ Coleta concluída - ' + new Date().toISOString());
  }
}

module.exports = ColetaService;
