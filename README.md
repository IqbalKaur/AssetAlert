# AssetAlert

Monorepo for monitoring and acknowledging operational alerts on industrial assets (generators, pumps, compressors, and similar equipment).

## Repository layout

| Folder | Description |
|--------|-------------|
| [`backend/`](backend/) | .NET 8 Web API — alert domain, in-memory repository, DI |
| [`frontend/`](frontend/) | React + TypeScript — `useAlerts` hook and dev UI (Vite on :5173) |

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)

## Quick start

Run the API from the backend project:

```bash
cd backend
dotnet run
```

In Development, Swagger UI is available at [http://localhost:5185/swagger](http://localhost:5185/swagger) (HTTP profile). HTTPS profile: [https://localhost:7164/swagger](https://localhost:7164/swagger).

See [backend/README.md](backend/README.md) for project structure, domain model, and implementation details.

## Status

The backend currently exposes the alert domain and an in-memory repository seeded with sample data. HTTP endpoints for alerts are not implemented yet.
