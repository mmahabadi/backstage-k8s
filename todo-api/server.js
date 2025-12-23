const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// In-memory storage (in real app, you'd use a database)
let todos = [
  { id: uuidv4(), text: 'Learn Backstage', completed: false, createdAt: new Date() },
  { id: uuidv4(), text: 'Set up Kubernetes', completed: false, createdAt: new Date() },
];

// Metrics storage (for monitoring later)
let metrics = {
  totalRequests: 0,
  todoCreated: 0,
  todoCompleted: 0,
  errors: 0,
  startTime: new Date()
};

// Middleware to track metrics
app.use((req, res, next) => {
  metrics.totalRequests++;
  next();
});

// Health check endpoint (important for Kubernetes)
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date(),
    uptime: Math.floor((new Date() - metrics.startTime) / 1000),
    version: '1.0.0'
  });
});

// Metrics endpoint (for monitoring)
app.get('/metrics', (req, res) => {
  res.json({
    ...metrics,
    totalTodos: todos.length,
    completedTodos: todos.filter(t => t.completed).length,
    pendingTodos: todos.filter(t => !t.completed).length
  });
});

// API Routes

// GET /api/todos - Get all todos
app.get('/api/todos', (req, res) => {
  try {
    res.json(todos);
  } catch (error) {
    metrics.errors++;
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/todos - Create a new todo
app.post('/api/todos', (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Todo text is required' });
    }
    
    const newTodo = {
      id: uuidv4(),
      text: text.trim(),
      completed: false,
      createdAt: new Date()
    };
    
    todos.push(newTodo);
    metrics.todoCreated++;
    
    res.status(201).json(newTodo);
  } catch (error) {
    metrics.errors++;
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/todos/:id - Update a todo
app.put('/api/todos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { text, completed } = req.body;
    
    const todoIndex = todos.findIndex(todo => todo.id === id);
    
    if (todoIndex === -1) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    
    if (text !== undefined) todos[todoIndex].text = text.trim();
    if (completed !== undefined) {
      todos[todoIndex].completed = completed;
      if (completed) metrics.todoCompleted++;
    }
    
    todos[todoIndex].updatedAt = new Date();
    
    res.json(todos[todoIndex]);
  } catch (error) {
    metrics.errors++;
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/todos/:id - Delete a todo
app.delete('/api/todos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const todoIndex = todos.findIndex(todo => todo.id === id);
    
    if (todoIndex === -1) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    
    todos.splice(todoIndex, 1);
    res.status(204).send();
  } catch (error) {
    metrics.errors++;
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Simulate some load for testing (optional endpoint)
app.get('/api/load-test', (req, res) => {
  // Simulate some processing time
  const delay = Math.random() * 1000; // 0-1 second delay
  setTimeout(() => {
    res.json({ message: 'Load test completed', delay });
  }, delay);
});

// Error handling
app.use((err, req, res, next) => {
  metrics.errors++;
  console.error(err.stack);
  res.status(500).json({ error: 'Something broke!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Todo API server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📈 Metrics: http://localhost:${PORT}/metrics`);
  console.log(`📝 API: http://localhost:${PORT}/api/todos`);
});

module.exports = app;
