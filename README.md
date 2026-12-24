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

## Project Structure

```text
OpsMind-AI/
├── client/                 # React and Vite dashboard
│   ├── public/             # Static public assets
│   └── src/                # Frontend components and styles
├── server/                 # Express API
│   ├── config/             # Database configuration
│   ├── controllers/        # Request handlers
│   ├── middleware/         # Shared middleware
│   ├── models/             # Mongoose models
│   └── routes/             # API routes
├── package.json            # Root development scripts
└── README.md
```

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

   Copy [server/.env.example](server/.env.example) to `server/.env`.
   On macOS or Linux:

   ```bash
   cp server/.env.example server/.env
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item server/.env.example server/.env
   ```

   Replace the example values in `server/.env`:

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

## Render Deployment

For a backend Web Service using the repository root:

- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/api/health`

The root `postinstall` script installs the dependencies declared in `server/package.json`.

Alternatively, set the service Root Directory to `server` and use:

- Build Command: `npm ci`
- Start Command: `npm start`

Configure `MONGO_URI`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, and `CLIENT_URL` in the Render environment. Do not upload `server/.env`.

In MongoDB Atlas, allow network access from Render. The simplest setup is to add `0.0.0.0/0` to Atlas Network Access, or configure Atlas to use Render's outbound IP range if available for your plan. Ensure the Atlas database user in `MONGO_URI` has read/write access.

## AI Testing

Open **AI Assistant** in the dashboard and send a message. Testing uses OpenRouter's `openrouter/free` route only, and the server may select any available free model through that route.

You can also call the backend directly:

```powershell
$body = @{ message = "Summarize the current incident status." } | ConvertTo-Json
Invoke-RestMethod -Uri http://localhost:5000/api/chat -Method Post -ContentType "application/json" -Body $body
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

## Live Demo

[Launch OpsMind AI](https://ops-mind-m90lqcv6p-ipsii.vercel.app/)

## Deployment

- Frontend — Vercel
- Backend — Render
- Database — MongoDB Atlas

## Backend Health

[Check Backend Status](https://opsmind-ai-5rbd.onrender.com/api/health)
