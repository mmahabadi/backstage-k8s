# Todo Frontend

A React frontend for the Todo API, featuring real-time metrics and a clean UI.

## Features

- ✅ Modern React app with hooks
- ✅ Real-time metrics display
- ✅ Responsive design
- ✅ Error handling and loading states
- ✅ Docker support with nginx
- ✅ API proxy configuration

## Development

```bash
npm install
npm start
```

Runs on http://localhost:3000

## Production Build

```bash
npm run build
```

## Docker

```bash
docker build -t todo-frontend .
docker run -p 80:80 todo-frontend
```

## Environment Variables

- `REACT_APP_API_URL`: API base URL (defaults to '/api' for proxy)
