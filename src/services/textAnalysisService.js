const natural   = require('natural');
const axios     = require('axios');

class TextAnalysisService {
  constructor() {
    // stopwords
    this.stopwords    = new Set([
      'a', 
      'o', 
      'e', 
      'é', 
      'de', 
      'do', 
      'da', 
      'em', 
      'um', 
      'uma', 
      'para', 
      'com', 
      'não', 
      'na', 
      'no', 
      'se', 
      'que', 
      'mais', 
      'por', 
      'isso', 
      'ele', 
      'ela', 
      'como', 
      'mas', 
      'foi', 
      'ao', 
      'eu', 
      'muito', 
      'já', 
      'está', 
      'meu', 
      'sua', 
      'ou', 
      'ser', 
      'quando', 
      'muito', 
      'há', 
      'nos', 
      'só', 
      'pelo', 
      'pela', 
      'até', 
      'isso', 
      'ela', 
      'entre', 
      'era', 
      'depois', 
      'sem', 
      'mesmo', 
      'aos', 
      'ter', 
      'seus', 
      'suas', 
      'numa', 
      'pelos', 
      'pelas', 
      'esse', 
      'esses', 
      'essa', 
      'essas', 
      'num', 
      'numa', 
      'uns', 
      'umas', 
      'também', 
      'nem', 
      'bem', 
      'pode', 
      'onde', 
      'vez', 
      'só', 
      'pelo', 
      'nos', 
      'as', 
      'os', 
      'à', 
      'às', 
      'lhe', 
      'lhes', 
      'me', 
      'mim', 
      'comigo', 
      'te', 
      'ti', 
      'contigo', 
      'conosco', 
      'convosco'
    ]);
    
    this.lastAnalysis  = null;
  }

  /**
   * @param {string} text 
   * @returns {Object}
   */
  async analyzeText(text) {

    if (!text || typeof text !== 'string') throw new Error('Text must be a non-empty string');
    
    const cleanText     = text.toLowerCase().replace(/[^\w\sáéíóúâêîôûàèìòùãõç]/g, ' ');
    const tokenizer     = new natural.WordTokenizer();
    const words         = tokenizer.tokenize(cleanText) || [];
    const filteredWords = words.filter(word => word.length > 2 && !this.stopwords.has(word));
    const wordFreq      = {};

    filteredWords.forEach(word => { wordFreq[word] = (wordFreq[word] || 0) + 1; });

    const topWords = Object.entries(wordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([word, count]) => ({ word, count }));

    const sentiment = await this.getSentiment(text);

    this.lastAnalysis = {
      originalText: text,
      words:        filteredWords,
      timestamp:    new Date().toISOString()
    };

    return {
      wordCount: words.length,
      topWords,
      sentiment,
      analysisTimestamp: new Date().toISOString()
    };
  }

  /**
   * @param {string} text 
   * @returns {Object}
   */
  async getSentiment(text) {
    try {
      const response = await axios.post('https://api-inference.huggingface.co/models/cardiffnlp/twitter-roberta-base-sentiment-latest',
        { 
          inputs: text 
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000
        }
      );

      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        const results   = response.data[0];
        const topResult = results.reduce((prev, current) => (prev.score > current.score) ? prev : current);
        const labelMap  = {
          'LABEL_0':  'negativo',
          'LABEL_1':  'neutro', 
          'LABEL_2':  'positivo',
          'NEGATIVE': 'negativo',
          'NEUTRAL':  'neutro',
          'POSITIVE': 'positivo'
        };

        return {
          sentiment: labelMap[topResult.label] || topResult.label,
          confidence: Math.round(topResult.score * 100) / 100,
          details: results.map(r => ({
              label: labelMap[r.label] || r.label,
              score: Math.round(r.score * 100) / 100
            }))
        };
      }
    } catch (error) {
      console.warn('Sentiment analysis failed, using fallback:', error.message);
    }

    const positiveWords = [
      'excelente', 'fantástico', 'maravilhoso', 'perfeito', 'incrível', 'espetacular', 'sensacional',
      'extraordinário', 'excepcional', 'magnífico', 'brilhante', 'genial', 'adorei', 'amei',
      'bom', 'boa', 'ótimo', 'ótima', 'legal', 'bacana', 'interessante', 'agradável', 'feliz',
      'alegre', 'contente', 'satisfeito', 'satisfeita', 'positivo', 'positiva', 'amor', 'gosto',
      'sucesso', 'vitória', 'conquista', 'prazer', 'diversão', 'animado', 'animada', 'empolgado',
      'empolgada', 'motivado', 'motivada', 'confiante', 'esperançoso', 'esperançosa', 'grato',
      'grata', 'felicidade', 'alegria', 'sorriso', 'riso', 'celebrar', 'comemorar', 'vencer'
    ];
    
    const negativeWords = [
      'péssimo', 'péssima', 'horrível', 'terrível', 'detesto', 'odeio', 'nojento', 'repugnante',
      'insuportável', 'intolerável', 'desastroso', 'catastrófico', 'lamentável', 'revoltante',
      'ruim', 'má', 'mau', 'chato', 'chata', 'triste', 'tristeza', 'raiva', 'bravo', 'brava',
      'irritado', 'irritada', 'nervoso', 'nervosa', 'estressado', 'estressada', 'preocupado',
      'preocupada', 'ansioso', 'ansiosa', 'medo', 'fracasso', 'derrota', 'problema', 'erro',
      'dificuldade', 'difícil', 'impossível', 'negativo', 'negativa', 'desapontado', 'desapontada',
      'frustrado', 'frustrada', 'decepcionado', 'decepcionada', 'chorar', 'lágrimas', 'sofrer',
      'dor', 'machucado', 'machucada', 'perdido', 'perdida', 'confuso', 'confusa'
    ];
    
    const intensifiers = ['muito', 'super', 'extremamente', 'totalmente', 'completamente', 'bastante', 'bem', 'meio', 'um pouco'];
    
    const words = text.toLowerCase().split(/\s+/);
    let positiveScore = 0;
    let negativeScore = 0;
    let totalWords    = words.length;
    
    for (let i = 0; i < words.length; i++) {
      const word        = words[i];
      let multiplier    = 1;
      
      if (i > 0 && intensifiers.includes(words[i-1])) {
        multiplier = words[i-1] === 'muito' || words[i-1] === 'super' || words[i-1] === 'extremamente' ? 2 : 1.5;
      }
      
      const isVeryPositive = ['excelente', 'fantástico', 'maravilhoso', 'perfeito', 'incrível', 'espetacular', 'sensacional', 'extraordinário', 'excepcional', 'magnífico', 'brilhante', 'genial', 'adorei', 'amei'].some(pos => word.includes(pos));
      const isPositive     = positiveWords.some(pos => word.includes(pos));
      
      if (isVeryPositive) {
        positiveScore += 2 * multiplier;
      } else if (isPositive) {
        positiveScore += 1 * multiplier;
      }
      
      const isVeryNegative = ['péssimo', 'péssima', 'horrível', 'terrível', 'detesto', 'odeio', 'nojento', 'repugnante', 'insuportável', 'intolerável', 'desastroso', 'catastrófico', 'lamentável', 'revoltante'].some(neg => word.includes(neg));
      const isNegative     = negativeWords.some(neg => word.includes(neg));
      
      if (isVeryNegative) {
        negativeScore += 2 * multiplier;
      } else if (isNegative) {
        negativeScore += 1 * multiplier;
      }
    }
    
    let sentiment         = 'neutro';
    let confidence        = 0.5;
    let summary           = '';
    let intensity         = '';
    
    const scoreDifference     = Math.abs(positiveScore - negativeScore);
    const totalSentimentWords = positiveScore + negativeScore;
    
    if (positiveScore > negativeScore) {
      sentiment = 'positivo';
      
      if (scoreDifference >= 4) {
        intensity   = 'muito';
        confidence  = 0.9;
        summary     = 'O texto expressa sentimentos muito positivos e otimistas.';
      } else if (scoreDifference >= 2) {
        intensity   = 'moderadamente';
        confidence  = 0.8;
        summary     = 'O texto tem um tom positivo e agradável.';
      } else {
        intensity   = 'levemente';
        confidence  = 0.65;
        summary     = 'O texto tende a ser positivo, com algumas expressões otimistas.';
      }
    } else if (negativeScore > positiveScore) {
      sentiment = 'negativo';
      
      if (scoreDifference >= 4) {
        intensity   = 'muito';
        confidence  = 0.9;
        summary     = 'O texto expressa sentimentos muito negativos e pessimistas.';
      } else if (scoreDifference >= 2) {
        intensity   = 'moderadamente';
        confidence  = 0.8;
        summary     = 'O texto tem um tom negativo e desagradável.';
      } else {
        intensity   = 'levemente';
        confidence  = 0.65;
        summary     = 'O texto tende a ser negativo, com algumas expressões pessimistas.';
      }
    } else {
      if (totalSentimentWords === 0) {
        summary     = 'O texto é neutro, sem expressões claras de sentimento positivo ou negativo.';
        confidence  = 0.7;
      } else {
        summary     = 'O texto apresenta um equilíbrio entre sentimentos positivos e negativos.';
        confidence  = 0.6;
      }
    }

    return {
      sentiment,
      confidence: Math.round(confidence * 100) / 100,
      intensity,
      summary,
      source: 'análise avançada',
      details: {
        wordsAnalyzed: totalWords,
        positiveWords: Math.round(positiveScore),
        negativeWords: Math.round(negativeScore),
        sentimentRatio: totalSentimentWords > 0 ? Math.round((Math.max(positiveScore, negativeScore) / totalSentimentWords) * 100) : 0
      }
    };
  }

  /**
   * @param {string} term 
   * @returns {Object} 
   */
  searchTerm(term) {
    if (!this.lastAnalysis) {
      return {
        found: false,
        message: 'Nenhuma análise anterior encontrada. Execute uma análise primeiro.'
      };
    }

    if (!term || typeof term !== 'string') throw new Error('Term must be a non-empty string');

    const searchTerm = term.toLowerCase();
    const found      = this.lastAnalysis.words.some(word => word.includes(searchTerm) || searchTerm.includes(word));

    return {
      found,
      term: searchTerm,
      message: found 
        ? `O termo "${term}" foi encontrado na última análise.`
        : `O termo "${term}" não foi encontrado na última análise.`,
      lastAnalysisTimestamp: this.lastAnalysis.timestamp
    };
  }
}

module.exports = new TextAnalysisService();
