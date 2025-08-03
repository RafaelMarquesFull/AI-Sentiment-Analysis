const express             = require('express');
const cors                = require('cors');
const helmet              = require('helmet');
const rateLimit           = require('express-rate-limit');
const swaggerUi           = require('swagger-ui-express');
const swaggerJsdoc        = require('swagger-jsdoc');
const textAnalysisRoutes  = require('./routes/textAnalysis');
const { errorHandler }    = require('./middleware/errorHandler');
const app                 = express();
const PORT                = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      100,
  message:  'Too many requests from this IP, please try again later.'
});

app.use(limiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const swaggerOptions = {
  definition: {
    openapi:       '3.0.0',
    info: {
      title:       'Text Analysis API',
      version:     '1.0.0',
      description: 'API simples para análise de texto com estatísticas básicas e detecção de sentimento usando IA',
    },
    servers: [
      {
        url:         `http://localhost:${PORT}`,
        description: 'Development server',
      },
    ],
  },
  apis: ['./src/routes/*.js'],
};

const specs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
app.use('/api', textAnalysisRoutes);
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status:    'OK', 
    message:   'Text Analysis API is running',
    timestamp: new Date().toISOString()
  });
});

app.get('/', (req, res) => {
  res.json({
    message:       'Welcome to Text Analysis API',
    documentation: '/api-docs',
    endpoints: {
      'POST /api/analyze-text': 'Analyze text and get statistics with sentiment',
      'GET /api/search-term': 'Search for a term in the last analysis'
    }
  });
});

app.use(errorHandler);

app.use('*', (req, res) => {
  res.status(404).json({
    error:     'Endpoint not found',
    message:   'The requested endpoint does not exist'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Text Analysis API running on port ${PORT}`);
  console.log(`📚 Documentation available at http://localhost:${PORT}/api-docs`);
  console.log(`🏥 Health check at http://localhost:${PORT}/health`);
});

module.exports = app;
