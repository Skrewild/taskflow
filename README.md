# TaskFlow

Project management and analytics web application for research on synthetic speech detection in phone calls, built with a modular frontend architecture.

**Stack:** React 19, TypeScript, Redux Toolkit, React Router, Recharts, Vite, Vitest

## Architecture

![Architecture](docs/architecture.png)

The project is split into four layers: `app → features → shared → core`.
Each feature (auth, projects, calls, dashboard, users, notifications, settings) is an independent module with its own `ui`, `model` and `api`.

Project structure: [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)
Report: [docs/Report.docx](docs/Report.docx)

## Installation

Requirements: Node.js 20+

```bash
npm install
```

## Running

```bash
npm run dev
```

Open http://localhost:5173 and sign in:

- admin: `admin@taskflow.dev` / `admin123`
- user: `user@taskflow.dev` / `user123`

The app uses a built-in mock REST API by default. Call check results are prepared demo data, the detection model is not connected yet. To use a real backend, create `.env.local`:

```
VITE_API_MODE=http
VITE_API_BASE_URL=https://your-api/api
```

## Other commands

```bash
npm run build   # production build
npm test        # run tests
```
