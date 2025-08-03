## Text Analysis API

Uma API simples para análise de texto que fornece estatísticas básicas e detecção de sentimento usando inteligência artificial.

## 🛠️ Tecnologias Utilizadas

*   **Linguagem**: Node.js
*   **Framework**: Express.js
*   **Processamento de Texto**: Natural (NLP)
*   **IA para Sentimento**: HuggingFace Inference API (publica)
*   **Documentação**: Swagger/OpenAPI
*   **Banco de Dados**: Cache em memória (com opção SQLite)
*   **Segurança**: Helmet, CORS, Rate Limiting

## 📋 Funcionalidades

### Endpoint Principal

*   **POST /api/analyze-text**: Analisa um texto e retorna:
    *   Contagem total de palavras
    *   Top 5 palavras mais frequentes (ignorando stopwords)
    *   Análise de sentimento usando IA

### Endpoint Opcional

*   **GET /api/search-term**: Busca um termo na última análise realizada

### Recursos Adicionais

*   Documentação interativa com Swagger
*   Rate limiting para proteção da API
*   Tratamento robusto de erros
*   Validação de entrada
*   Suporte a textos em português

## 🚀 Como Instalar e Usar

### Pré-requisitos

*   Node.js (versão 14 ou superior)
*   npm ou yarn

### Instalação

Clone o repositório:

Instale as dependências:

Inicie o servidor:

## Modo produção

npm start

````plaintext

4. Acesse a API:
- **Servidor**: http://localhost:3000
- **Documentação**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/health

### Exemplos de Uso

#### Análise de Texto
```bash
curl -X POST http://localhost:3000/api/analyze-text \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Este é um exemplo de texto para análise. O texto contém várias palavras interessantes e pode ter sentimentos positivos ou negativos."
  }'
````

**Resposta:**

```plaintext
{
  "success": true,
  "data": {
    "wordCount": 23,
    "topWords": [
      {"word": "texto", "count": 2},
      {"word": "exemplo", "count": 1},
      {"word": "análise", "count": 1},
      {"word": "palavras", "count": 1},
      {"word": "interessantes", "count": 1}
    ],
    "sentiment": {
      "sentiment": "positivo",
      "confidence": 0.85,
      "details": [...]
    },
    "analysisTimestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Busca de Termo

```plaintext
curl "http://localhost:3000/api/search-term?term=exemplo"
```

**Resposta:**

```plaintext
{
  "success": true,
  "data": {
    "found": true,
    "term": "exemplo",
    "message": "O termo \"exemplo\" foi encontrado na última análise.",
    "lastAnalysisTimestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

## 📚 Documentação da API

A documentação completa da API está disponível em `/api-docs` quando o servidor estiver rodando. Ela inclui:

*   Esquemas de requisição e resposta
*   Exemplos interativos
*   Códigos de status HTTP
*   Descrições detalhadas dos endpoints

## 🔧 Configuração

### Variáveis de Ambiente

Crie um arquivo `.env` (opcional) para configurações:

```plaintext
PORT=3000
NODE_ENV=development
```

### Personalização

*   **Stopwords**: Modifique a lista em `src/services/textAnalysisService.js`
*   **Rate Limiting**: Ajuste em `src/server.js`
*   **Timeout da IA**: Configure em `textAnalysisService.js`

## 🛡️ Segurança

*   Rate limiting (100 requests por 15 minutos por IP)
*   Validação rigorosa de entrada
*   Sanitização de dados
*   Headers de segurança com Helmet
*   Limite de tamanho de payload (10MB)

## 🔍 Tratamento de Erros

A API retorna códigos HTTP apropriados:

*   **200**: Sucesso
*   **400**: Dados de entrada inválidos
*   **404**: Recurso não encontrado
*   **429**: Rate limit excedido
*   **500**: Erro interno do servidor

## 🧪 Testando a API

### Teste Manual

Use a documentação Swagger em `/api-docs` para testar interativamente.

### Teste com cURL

Veja os exemplos na seção "Como Usar" acima.

## 📈 Melhorias Futuras

*   Persistência em banco de dados SQLite
*   Cache Redis para melhor performance
*   Suporte a múltiplos idiomas
*   Análise de emoções mais detalhada
*   Métricas e logging avançado
*   Testes automatizados

## 🤝 Contribuição

1.  Faça um fork do projeto
2.  Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3.  Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4.  Push para a branch (`git push origin feature/AmazingFeature`)
5.  Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

**Challenge by** [**Coodesh**](https://coodesh.com/)  
 

```plaintext
# Modo desenvolvimento (com auto-reload)
npm run dev
```

```plaintext
npm install
```

```plaintext
git clone <url-do-repositorio>
cd text-analysis-api
```