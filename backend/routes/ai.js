const express = require('express');
const router = express.Router();
const AIService = require('../services/aiService');
const db = require('../services/database');

router.post('/ask', async (req, res) => {
  try {
    const { prompt, model } = req.body;
    if (!prompt) return res.status(400).json({ error: 'Prompt é obrigatório' });
    
    const result = await AIService.ask(prompt, model);
    
    db.prepare(`
      INSERT INTO historico_consultas (pergunta, resposta, ia_utilizada)
      VALUES (?, ?, ?)
    `).run(prompt, result.text, result.model);
    
    res.json({
      success: true,
      resposta: result.text,
      ia_utilizada: result.model,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao processar consulta' });
  }
});

router.post('/relatorio', async (req, res) => {
  try {
    const { tipo } = req.body;
    const result = await AIService.gerarRelatorio(tipo);
    res.json({ success: true, relatorio: result.text, ia_utilizada: result.model });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/historico', (req, res) => {
  const consultas = db.prepare('SELECT * FROM historico_consultas ORDER BY created_at DESC LIMIT 20').all();
  res.json(consultas);
});

module.exports = router;
