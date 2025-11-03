require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const { Pool } = require('pg');
const { v4: uuidv4 } = require('uuid');
const axios = require('axios');
const { NodeSSH } = require('node-ssh');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(express.json({ limit: '10mb' }));

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Test database connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Database connection error:', err);
  } else {
    console.log('✅ Database connected:', res.rows[0].now);
  }
});

// Authentication middleware
const authenticate = (req, res, next) => {
  const apiKey = req.headers['x-api-key'] || req.headers['authorization']?.replace('Bearer ', '');
  
  if (!apiKey) {
    return res.status(401).json({ error: 'API key required' });
  }

  if (apiKey === process.env.SERVER_API_KEY || apiKey === process.env.ADMIN_API_KEY) {
    req.isAdmin = apiKey === process.env.ADMIN_API_KEY;
    next();
  } else {
    return res.status(403).json({ error: 'Invalid API key' });
  }
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// OpenAI chat endpoint
app.post('/api/chat', authenticate, async (req, res) => {
  try {
    const { message, conversationId, userId } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Create conversation if not exists
    const convId = conversationId || uuidv4();
    
    // Save user message to database
    await pool.query(
      'INSERT INTO messages (id, conversation_id, user_id, role, content, created_at) VALUES ($1, $2, $3, $4, $5, NOW())',
      [uuidv4(), convId, userId || 'anonymous', 'user', message]
    );

    // Get conversation history
    const historyResult = await pool.query(
      'SELECT role, content FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC LIMIT 20',
      [convId]
    );

    const messages = [
      { role: 'system', content: process.env.SYSTEM_PROMPT },
      ...historyResult.rows
    ];

    // Call OpenAI API
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: messages,
        temperature: 0.7,
        max_tokens: 2000
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const assistantMessage = response.data.choices[0].message.content;

    // Save assistant message to database
    await pool.query(
      'INSERT INTO messages (id, conversation_id, user_id, role, content, created_at) VALUES ($1, $2, $3, $4, $5, NOW())',
      [uuidv4(), convId, userId || 'anonymous', 'assistant', assistantMessage]
    );

    res.json({
      conversationId: convId,
      message: assistantMessage,
      usage: response.data.usage
    });

  } catch (error) {
    console.error('Chat error:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to process chat',
      details: error.response?.data?.error?.message || error.message
    });
  }
});

// SSH execution endpoint
app.post('/api/execute', authenticate, async (req, res) => {
  if (!req.isAdmin) {
    return res.status(403).json({ error: 'Admin access required for execution' });
  }

  try {
    const { command, host, user, port } = req.body;

    if (!command) {
      return res.status(400).json({ error: 'Command is required' });
    }

    const ssh = new NodeSSH();

    // Get SSH key
    let privateKey;
    if (process.env.EXEC_PRIVATE_KEY_PATH) {
      privateKey = await fs.readFile(process.env.EXEC_PRIVATE_KEY_PATH, 'utf8');
    } else if (process.env.EXEC_PRIVATE_KEY) {
      privateKey = process.env.EXEC_PRIVATE_KEY.replace(/\\n/g, '\n');
    } else {
      return res.status(500).json({ error: 'SSH key not configured' });
    }

    // Connect to SSH
    await ssh.connect({
      host: host || process.env.EXEC_DEFAULT_HOST,
      username: user || process.env.EXEC_DEFAULT_USER,
      port: port || parseInt(process.env.EXEC_DEFAULT_PORT),
      privateKey: privateKey
    });

    // Execute command
    const result = await ssh.execCommand(command);

    ssh.dispose();

    // Log execution
    await pool.query(
      'INSERT INTO executions (id, command, host, user, stdout, stderr, exit_code, executed_at) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())',
      [uuidv4(), command, host || process.env.EXEC_DEFAULT_HOST, user || process.env.EXEC_DEFAULT_USER, result.stdout, result.stderr, result.code]
    );

    res.json({
      success: result.code === 0,
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: result.code
    });

  } catch (error) {
    console.error('Execution error:', error.message);
    res.status(500).json({ 
      error: 'Failed to execute command',
      details: error.message
    });
  }
});

// Get conversation history
app.get('/api/conversations/:conversationId', authenticate, async (req, res) => {
  try {
    const { conversationId } = req.params;

    const result = await pool.query(
      'SELECT id, role, content, created_at FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC',
      [conversationId]
    );

    res.json({
      conversationId,
      messages: result.rows
    });

  } catch (error) {
    console.error('Get conversation error:', error.message);
    res.status(500).json({ 
      error: 'Failed to get conversation',
      details: error.message
    });
  }
});

// Get user conversations
app.get('/api/users/:userId/conversations', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      `SELECT DISTINCT conversation_id, 
       MIN(created_at) as started_at,
       MAX(created_at) as last_message_at,
       COUNT(*) as message_count
       FROM messages 
       WHERE user_id = $1 
       GROUP BY conversation_id 
       ORDER BY last_message_at DESC 
       LIMIT 50`,
      [userId]
    );

    res.json({
      userId,
      conversations: result.rows
    });

  } catch (error) {
    console.error('Get conversations error:', error.message);
    res.status(500).json({ 
      error: 'Failed to get conversations',
      details: error.message
    });
  }
});

// Admin: Get execution logs
app.get('/api/admin/executions', authenticate, async (req, res) => {
  if (!req.isAdmin) {
    return res.status(403).json({ error: 'Admin access required' });
  }

  try {
    const result = await pool.query(
      'SELECT id, command, host, user, exit_code, executed_at FROM executions ORDER BY executed_at DESC LIMIT 100'
    );

    res.json({
      executions: result.rows
    });

  } catch (error) {
    console.error('Get executions error:', error.message);
    res.status(500).json({ 
      error: 'Failed to get executions',
      details: error.message
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Bietalreef Assistant API running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🤖 OpenAI Model: ${process.env.OPENAI_MODEL || 'gpt-4o-mini'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, closing server...');
  pool.end();
  process.exit(0);
});
