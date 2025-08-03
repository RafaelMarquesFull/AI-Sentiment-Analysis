const express = require('express');
const router = express.Router();
const textAnalysisService = require('../services/textAnalysisService');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * @swagger
 * components:
 *   schemas:
 *     TextAnalysisRequest:
 *       type: object
 *       required:
 *         - text
 *       properties:
 *         text:
 *           type: string
 *           description: Text to be analyzed
 *           example: "Este produto é absolutamente fantástico! Estou muito feliz com a compra. A qualidade é excelente e superou todas as minhas expectativas. Recomendo para todos!"
 *     TextAnalysisResponse:
 *       type: object
 *       properties:
 *         wordCount:
 *           type: integer
 *           description: Total number of words in the text
 *         topWords:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               word:
 *                 type: string
 *               count:
 *                 type: integer
 *           description: Top 5 most frequent words (excluding stopwords)
 *         sentiment:
 *           type: object
 *           properties:
 *             sentiment:
 *               type: string
 *               enum: [positivo, negativo, neutro]
 *             confidence:
 *               type: number
 *               format: float
 *         analysisTimestamp:
 *           type: string
 *           format: date-time
 *     SearchTermResponse:
 *       type: object
 *       properties:
 *         found:
 *           type: boolean
 *         term:
 *           type: string
 *         message:
 *           type: string
 *         lastAnalysisTimestamp:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/analyze-text:
 *   post:
 *     summary: Analyze text and return statistics with sentiment
 *     description: Analyzes the provided text and returns word count, top 5 frequent words, and sentiment analysis
 *     tags: [Text Analysis]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TextAnalysisRequest'
 *     responses:
 *       200:
 *         description: Text analysis completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TextAnalysisResponse'
 *       400:
 *         description: Invalid input data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
router.post('/analyze-text', asyncHandler(async (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({
      error:     'Campo "text" é obrigatório',
      message:   'Por favor, forneça um texto para análise'
    });
  }

  if (typeof text !== 'string') {
    return res.status(400).json({
      error:     'Campo "text" deve ser uma string',
      message:   'O texto deve ser fornecido como uma string'
    });
  }

  if (text.trim().length === 0) {
    return res.status(400).json({
      error:     'Texto não pode estar vazio',
      message:   'Por favor, forneça um texto válido para análise'
    });
  }

  if (text.length > 10000) {
    return res.status(400).json({
      error:     'Texto muito longo',
      message:   'O texto deve ter no máximo 10.000 caracteres'
    });
  }

  try {
    const analysis = await textAnalysisService.analyzeText(text);
    
    res.status(200).json({
      success: true,
      data:    analysis
    });
  } catch (error) {
    console.error('Error analyzing text:', error);
    res.status(500).json({
      error:     'Erro interno do servidor',
      message:   'Ocorreu um erro ao analisar o texto. Tente novamente.'
    });
  }
}));

/**
 * @swagger
 * /api/search-term:
 *   get:
 *     summary: Search for a term in the last analysis
 *     description: Searches for a specific term in the most recent text analysis
 *     tags: [Text Analysis]
 *     parameters:
 *       - in: query
 *         name: term
 *         required: true
 *         schema:
 *           type: string
 *         description: Term to search for in the last analysis
 *         example: "exemplo"
 *     responses:
 *       200:
 *         description: Search completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SearchTermResponse'
 *       400:
 *         description: Invalid query parameter
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *       404:
 *         description: No previous analysis found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 */
router.get('/search-term', asyncHandler(async (req, res) => {
  const { term } = req.query;

  if (!term) {
    return res.status(400).json({
      error:     'Parâmetro "term" é obrigatório',
      message:   'Por favor, forneça um termo para buscar'
    });
  }

  if (typeof term !== 'string') {
    return res.status(400).json({
      error:     'Parâmetro "term" deve ser uma string',
      message:   'O termo deve ser fornecido como uma string'
    });
  }

  if (term.trim().length === 0) {
    return res.status(400).json({
      error:     'Termo não pode estar vazio',
      message:   'Por favor, forneça um termo válido para buscar'
    });
  }

  try {
    const searchResult = textAnalysisService.searchTerm(term);
    
    if (!searchResult.found && searchResult.message.includes('Nenhuma análise anterior')) {
      return res.status(404).json({
        error:     'Nenhuma análise anterior encontrada',
        message:   'Execute uma análise de texto primeiro usando POST /api/analyze-text'
      });
    }

    res.status(200).json({
      success: true,
      data:    searchResult
    });
  } catch (error) {
    console.error('Error searching term:', error);
    res.status(500).json({
      error:     'Erro interno do servidor',
      message:   'Ocorreu um erro ao buscar o termo. Tente novamente.'
    });
  }
}));

module.exports = router;
