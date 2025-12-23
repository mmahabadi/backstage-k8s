# Todo API

A simple Node.js REST API for managing todos, designed to work with Backstage monitoring.

## Features

- ✅ CRUD operations for todos
- ✅ Health check endpoint
- ✅ Metrics endpoint for monitoring
- ✅ Rate limiting
- ✅ Error handling
- ✅ Docker support
- ✅ Unit tests

## API Endpoints

- `GET /health` - Health check
- `GET /metrics` - Application metrics
- `GET /api/todos` - Get all todos
- `POST /api/todos` - Create a new todo
- `PUT /api/todos/:id` - Update a todo
- `DELETE /api/todos/:id` - Delete a todo

## Running Locally

```bash
npm install
npm run dev
```

## Running Tests

```bash
npm test
```

## Docker

```bash
docker build -t todo-api .
docker run -p 3001:3001 todo-api
```
