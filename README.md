# AssetAlert

Monorepo for monitoring and acknowledging operational alerts on industrial assets (generators, pumps, compressors, and similar equipment).

## Repository layout

| Folder | Description |
|--------|-------------|
| [`backend/`](backend/) | .NET 8 Web API — alerts API, in-memory repository, integration tests |
| [`frontend/`](frontend/) | React + TypeScript (Vite, MUI) — filters, table, acknowledge UI |

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- Node.js 18+ and [pnpm](https://pnpm.io/) (or npm) for the frontend

## Quick start

Run the API and the UI in two terminals:

```bash
# Terminal 1 — API (http://localhost:5185)
cd backend
dotnet run

# Terminal 2 — UI (http://localhost:5173)
cd frontend
pnpm install
pnpm dev
```

Swagger (Development): [http://localhost:5185/swagger](http://localhost:5185/swagger)

## Testing

```bash
# Backend — integration tests
cd backend
dotnet test AssetAlert.Tests/AssetAlert.Tests.csproj

# Frontend — unit tests (Vitest)
cd frontend
pnpm test
```

See [backend/README.md](backend/README.md#tests) and [frontend/README.md](frontend/README.md#tests) for what each suite covers.

## Features

| Area | Highlights |
|------|------------|
| **Backend** | `GET /api/alerts` with optional filters; `POST /api/alerts/{id}/acknowledge`; 20 seeded alerts; RFC 7807 problem details for invalid input |
| **Frontend** | `useAlerts` hook with debounced search, abortable fetch, retry, and optimistic acknowledge; MUI table with severity chips; loading skeleton, error retry, and empty state; Vitest unit tests for URL building and hook fetch |

See [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md) for full detail.

## Documentation

- [Backend API and domain](backend/README.md)
- [Frontend app and components](frontend/README.md)
