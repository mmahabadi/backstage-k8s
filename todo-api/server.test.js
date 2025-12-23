const request = require('supertest');
const app = require('./server');

describe('Todo API', () => {
  test('GET /health should return healthy status', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('healthy');
  });

  test('GET /api/todos should return todos array', async () => {
    const response = await request(app).get('/api/todos');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test('POST /api/todos should create a new todo', async () => {
    const newTodo = { text: 'Test todo' };
    const response = await request(app).post('/api/todos').send(newTodo);
    expect(response.status).toBe(201);
    expect(response.body.text).toBe('Test todo');
    expect(response.body.completed).toBe(false);
  });
});
