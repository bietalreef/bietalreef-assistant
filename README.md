# 🏗️ Bietalreef Assistant Backend API

Backend API for Bietalreef AI Assistant with OpenAI integration, SSH execution capabilities, and PostgreSQL database.

## 🚀 Features

- ✅ **OpenAI Chat Integration** - GPT-4o-mini powered conversations
- ✅ **SSH Command Execution** - Remote server management
- ✅ **PostgreSQL Database** - Conversation and execution logging
- ✅ **API Key Authentication** - Secure endpoints
- ✅ **Admin Panel Support** - Execution logs and analytics
- ✅ **Arabic Language Support** - UAE dialect system prompt
- ✅ **CORS Enabled** - Frontend integration ready

## 📋 Prerequisites

- Node.js >= 18
- PostgreSQL database
- OpenAI API key
- SSH private key (for execution features)

## 🔧 Installation

### 1. Clone the repository

```bash
git clone https://github.com/bietalreef/bietalreef-assistant.git
cd bietalreef-assistant
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

**⚠️ IMPORTANT:** Never commit real API keys to the repository!

### 4. Set up the database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE bietalreef;

# Run schema
\c bietalreef
\i schema.sql
```

### 5. Start the server

```bash
# Development
npm run dev

# Production
npm start
```

## 🔐 GitHub Secrets Configuration

For deployment, set these secrets in your GitHub repository:

1. Go to **Settings** → **Secrets and variables** → **Actions**
2. Click **New repository secret**
3. Add the following secrets:

| Secret Name | Description | Example |
|-------------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key | `sk-...` |
| `OPENAI_MODEL` | OpenAI model name | `gpt-4o-mini` |
| `SERVER_API_KEY` | Frontend API key | `your-random-key-123` |
| `ADMIN_API_KEY` | Admin API key | `your-admin-key-456` |
| `DATABASE_URL` | PostgreSQL connection string | `postgres://user:pass@host:5432/db` |
| `EXEC_PRIVATE_KEY` | SSH private key content | `-----BEGIN OPENSSH...` |
| `EXEC_DEFAULT_HOST` | Default SSH host | `127.0.0.1` |
| `EXEC_DEFAULT_USER` | Default SSH user | `biet` |
| `EXEC_DEFAULT_PORT` | Default SSH port | `22` |
| `SYSTEM_PROMPT` | AI system prompt | `أنت "الوكيل..."` |

## 📡 API Endpoints

### Authentication

All endpoints require an API key in the header:

```bash
X-API-Key: your-api-key
# or
Authorization: Bearer your-api-key
```

### Endpoints

#### 1. Health Check

```http
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-11-03T10:00:00.000Z",
  "version": "1.0.0"
}
```

#### 2. Chat with AI

```http
POST /api/chat
Content-Type: application/json
X-API-Key: your-api-key

{
  "message": "مرحبا، كيف يمكنني مساعدتك؟",
  "conversationId": "uuid-optional",
  "userId": "user-123"
}
```

**Response:**
```json
{
  "conversationId": "uuid",
  "message": "مرحبا! أنا الوكيل الشخصي الإماراتي...",
  "usage": {
    "prompt_tokens": 50,
    "completion_tokens": 100,
    "total_tokens": 150
  }
}
```

#### 3. Execute SSH Command (Admin Only)

```http
POST /api/execute
Content-Type: application/json
X-API-Key: your-admin-api-key

{
  "command": "ls -la",
  "host": "127.0.0.1",
  "user": "biet",
  "port": 22
}
```

**Response:**
```json
{
  "success": true,
  "stdout": "total 48\ndrwxr-xr-x...",
  "stderr": "",
  "exitCode": 0
}
```

#### 4. Get Conversation History

```http
GET /api/conversations/:conversationId
X-API-Key: your-api-key
```

**Response:**
```json
{
  "conversationId": "uuid",
  "messages": [
    {
      "id": "uuid",
      "role": "user",
      "content": "مرحبا",
      "created_at": "2025-11-03T10:00:00.000Z"
    },
    {
      "id": "uuid",
      "role": "assistant",
      "content": "مرحبا بك!",
      "created_at": "2025-11-03T10:00:01.000Z"
    }
  ]
}
```

#### 5. Get User Conversations

```http
GET /api/users/:userId/conversations
X-API-Key: your-api-key
```

**Response:**
```json
{
  "userId": "user-123",
  "conversations": [
    {
      "conversation_id": "uuid",
      "started_at": "2025-11-03T10:00:00.000Z",
      "last_message_at": "2025-11-03T10:05:00.000Z",
      "message_count": 10
    }
  ]
}
```

#### 6. Get Execution Logs (Admin Only)

```http
GET /api/admin/executions
X-API-Key: your-admin-api-key
```

**Response:**
```json
{
  "executions": [
    {
      "id": "uuid",
      "command": "ls -la",
      "host": "127.0.0.1",
      "user": "biet",
      "exit_code": 0,
      "executed_at": "2025-11-03T10:00:00.000Z"
    }
  ]
}
```

## 🗄️ Database Schema

### Tables

#### `messages`
- `id` (UUID, PRIMARY KEY)
- `conversation_id` (UUID)
- `user_id` (VARCHAR)
- `role` (VARCHAR) - 'user', 'assistant', 'system'
- `content` (TEXT)
- `created_at` (TIMESTAMP)

#### `executions`
- `id` (UUID, PRIMARY KEY)
- `command` (TEXT)
- `host` (VARCHAR)
- `user` (VARCHAR)
- `stdout` (TEXT)
- `stderr` (TEXT)
- `exit_code` (INTEGER)
- `executed_at` (TIMESTAMP)

### Views

- `conversation_summary` - Aggregated conversation statistics
- `execution_stats` - Execution success/failure rates

## 🔒 Security Best Practices

1. **Never commit secrets** - Use `.env` or GitHub Secrets
2. **Rotate API keys** regularly
3. **Use strong passwords** for database
4. **Limit SSH key permissions** - Read-only if possible
5. **Enable HTTPS** in production
6. **Rate limit** API endpoints
7. **Monitor logs** for suspicious activity

## 🚢 Deployment

### Option 1: Manual Deployment

```bash
# On your server
git clone https://github.com/bietalreef/bietalreef-assistant.git
cd bietalreef-assistant
npm install
cp .env.example .env
# Edit .env with your values
npm start
```

### Option 2: PM2 (Recommended)

```bash
npm install -g pm2
pm2 start server.js --name bietalreef-assistant
pm2 save
pm2 startup
```

### Option 3: Docker

```bash
# Coming soon
```

## 📊 Monitoring

### Health Check

```bash
curl http://localhost:3001/health
```

### Logs

```bash
# PM2 logs
pm2 logs bietalreef-assistant

# Direct logs
tail -f logs/app.log
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

MIT License - see LICENSE file for details

## 📞 Support

For issues and questions:
- GitHub Issues: https://github.com/bietalreef/bietalreef-assistant/issues
- Email: support@bietalreef.ae

## 🎯 Roadmap

- [ ] WebSocket support for real-time chat
- [ ] File upload/download capabilities
- [ ] Multi-language support
- [ ] Rate limiting
- [ ] Caching layer (Redis)
- [ ] Docker deployment
- [ ] CI/CD pipeline
- [ ] API documentation (Swagger)
- [ ] Unit tests
- [ ] Load balancing support

---

**Made with ❤️ by Bietalreef Team**
