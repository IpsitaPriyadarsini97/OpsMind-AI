# OpsMind AI

OpsMind AI is a full-stack incident operations dashboard built with React, Vite, Express, MongoDB, and OpenRouter.

## Features

- Dashboard with total, open, investigating, and resolved incident counts
- Severity analytics for Critical, High, Medium, and Low incidents
- Create, edit, delete, search, filter, and resolve incidents
- AI Assistant chat powered by OpenRouter free models
- Per-incident AI summaries
- Responsive desktop and mobile layout
- Backend handling for OpenRouter authentication, rate limits, timeouts, and empty responses

## Tech Stack

- Frontend: React and Vite
- Backend: Node.js and Express
- Database: MongoDB with Mongoose
- AI: OpenRouter `openrouter/free`

## Prerequisites

- Node.js 18 or newer
- A MongoDB database
- An OpenRouter API key

## Setup

1. Install dependencies:

   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```

2. Configure the server environment:

   ```text
   server/.env
   ```

   Add:

   ```text
   MONGO_URI=your_mongodb_connection_string
   PORT=5000
   OPENROUTER_API_KEY=your_openrouter_api_key
   OPENROUTER_MODEL=openrouter/free
   CLIENT_URL=http://localhost:5173
   ```

   Keep `.env` private. It is excluded by Git. Never place the OpenRouter key in React or `VITE_*` variables.

3. Start both frontend and backend:

   ```bash
   npm run dev
   ```

   The dashboard will be available at `http://localhost:5173`. The API runs at `http://localhost:5000`.

## Individual Commands

- Frontend: `npm run dev:client`
- Backend: `npm run dev:server`
- Production build: `npm run build`
- Frontend lint: `npm --prefix client run lint`
- Backend start: `npm start`

## AI Testing

Open **AI Assistant** in the dashboard and send a message. Testing uses OpenRouter's `openrouter/free` route only, and the server may select any available free model through that route.

You can also call the backend directly:

```bash
curl -X POST http://localhost:5000/api/chat ^
  -H "Content-Type: application/json" ^
  -d "{\"message\":\"Summarize the current incident status.\"}"
```

## API Overview

- `GET /api/health`
- `GET /api/incidents`
- `POST /api/incidents`
- `GET /api/incidents/:id`
- `PUT /api/incidents/:id`
- `PATCH /api/incidents/:id`
- `DELETE /api/incidents/:id`
- `POST /api/incidents/:id/summary`
- `POST /api/chat`

## Security

- Store secrets in `server/.env`.
- Do not commit API keys or database credentials.
- Restrict CORS with `CLIENT_URL` in deployed environments.
