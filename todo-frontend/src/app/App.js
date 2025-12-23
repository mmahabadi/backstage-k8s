import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [metrics, setMetrics] = useState(null);

  // Fetch todos from API
  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/todos`);
      setTodos(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch todos');
      console.error('Error fetching todos:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch metrics from API
  const fetchMetrics = async () => {
    try {
      const response = await axios.get('/metrics');
      setMetrics(response.data);
    } catch (err) {
      console.error('Error fetching metrics:', err);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchTodos();
    fetchMetrics();
    
    // Refresh metrics every 30 seconds
    const metricsInterval = setInterval(fetchMetrics, 30000);
    
    return () => clearInterval(metricsInterval);
  }, []);

  // Add new todo
  const addTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    try {
      const response = await axios.post(`${API_BASE}/todos`, {
        text: newTodo.trim()
      });
      setTodos([...todos, response.data]);
      setNewTodo('');
      fetchMetrics(); // Update metrics
    } catch (err) {
      setError('Failed to add todo');
      console.error('Error adding todo:', err);
    }
  };

  // Toggle todo completion
  const toggleTodo = async (id, completed) => {
    try {
      const response = await axios.put(`${API_BASE}/todos/${id}`, {
        completed: !completed
      });
      setTodos(todos.map(todo => 
        todo.id === id ? response.data : todo
      ));
      fetchMetrics(); // Update metrics
    } catch (err) {
      setError('Failed to update todo');
      console.error('Error updating todo:', err);
    }
  };

  // Delete todo
  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_BASE}/todos/${id}`);
      setTodos(todos.filter(todo => todo.id !== id));
      fetchMetrics(); // Update metrics
    } catch (err) {
      setError('Failed to delete todo');
      console.error('Error deleting todo:', err);
    }
  };

  if (loading && todos.length === 0) {
    return (
      <div className="app">
        <div className="loading">Loading todos...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>📝 Todo App</h1>
          <p>Built for Backstage monitoring demo</p>
        </header>

        {error && (
          <div className="error">
            ⚠️ {error}
            <button onClick={fetchTodos} className="retry-btn">Retry</button>
          </div>
        )}

        {/* Metrics Panel */}
        {metrics && (
          <div className="metrics-panel">
            <h3>📊 Live Metrics</h3>
            <div className="metrics-grid">
              <div className="metric">
                <span className="metric-value">{metrics.totalTodos}</span>
                <span className="metric-label">Total Todos</span>
              </div>
              <div className="metric">
                <span className="metric-value">{metrics.completedTodos}</span>
                <span className="metric-label">Completed</span>
              </div>
              <div className="metric">
                <span className="metric-value">{metrics.pendingTodos}</span>
                <span className="metric-label">Pending</span>
              </div>
              <div className="metric">
                <span className="metric-value">{metrics.totalRequests}</span>
                <span className="metric-label">API Requests</span>
              </div>
            </div>
          </div>
        )}

        {/* Add Todo Form */}
        <form onSubmit={addTodo} className="add-todo-form">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="What needs to be done?"
            className="todo-input"
          />
          <button type="submit" className="add-btn">
            Add Todo
          </button>
        </form>

        {/* Todo List */}
        <div className="todo-list">
          {todos.length === 0 ? (
            <div className="empty-state">
              <p>No todos yet. Add one above! 👆</p>
            </div>
          ) : (
            todos.map(todo => (
              <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id, todo.completed)}
                  className="todo-checkbox"
                />
                <span className="todo-text">{todo.text}</span>
                <button 
                  onClick={() => deleteTodo(todo.id)}
                  className="delete-btn"
                  aria-label="Delete todo"
                >
                  🗑️
                </button>
              </div>
            ))
          )}
        </div>

        <footer className="footer">
          <p>🚀 Ready for Kubernetes deployment!</p>
          {metrics && (
            <p className="uptime">
              Server uptime: {Math.floor(metrics.uptime / 60)} minutes
            </p>
          )}
        </footer>
      </div>
    </div>
  );
}

export default App;
