# AssetAlert

Monorepo for monitoring and acknowledging operational alerts on industrial assets (generators, pumps, compressors, and similar equipment).

## How I used AI

### 1 Tools

| Tool | How I used it |
|------|----------------|
| **Claude (desktop)** | Before writing a single line of code, I opened Claude desktop to map out the strategy. I’ve used Claude’s desktop’s free version (Sonet 4.6 and turned Adaptive thinking feature on) to figure out how to solve the problem. I treated Claude like a Principal Software Architect. After getting an initial design and spec from Claude. I asked Claude to breakdown my problem into manageable features that I can test as I go, provide spec to implement each feature. |
| **Cursor (Agent)** | Scaffolding and implementing backend (.NET domain, repository, controllers, integration tests), frontend (Vite/React, MUI components, `useAlerts` hook), Vitest setup, and README updates |
| **Cursor (Plan)** | Breaking larger features into steps before implementation (acknowledge endpoint, FilterBar, loading/error states, dark mode, acknowledge dialog) |

### 2 What worked well vs. what I steered

**Worked well:** Turning feature phases into implementation, so I could test each feature as I go. This helped me avoid the app not working at the end and troubleshooting everything.

**I had to steer:**
* After asking to "commit readmes but gitignore the rest," the agent ignored all backend source; I corrected that to a **standard .NET `.gitignore`** (`bin/`, `obj/` only).
* I had to implement the Acknowledge By feature, but AI implemented it with bad user experience of asking the user again and again for their name. I corrected it to use session storage while in Plan mode. So the implementation came out correct the first time around.
* I had to narrow down choices of architecture that I felt comfortable with (React+TS, MUI, etc).

### 3 Representative Prompts

**Feature spec (backend):**

> Add an AlertsController with GET /api/alerts. Accept optional query params: severity (string, nullable) and assetName (string, nullable). Filter in the repository layer — add a GetFiltered method that does case-insensitive contains on AssetName and exact enum match on Severity. Return 400 with a problem detail if severity is supplied but not a valid enum value.

**Feature spec (frontend):**

> Create an AlertsTable component using MUI… Wire the button to acknowledge from useAlerts. Show a CircularProgress inside the button while that row's request is in flight — track per-row loading with a Set of pending ids.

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
