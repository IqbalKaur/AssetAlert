# AssetAlert Frontend

React + TypeScript (Vite) client for the AssetAlert API.

## Prerequisites

- Node.js 18+
- API running at http://localhost:5185 (see [backend/README.md](../backend/README.md))

## Run

```bash
pnpm install
pnpm dev
```

Dev server: http://localhost:5173 (CORS allowed by the API).

## useAlerts hook

```typescript
import { useAlerts } from './hooks';

const { alerts, loading, error, acknowledge } = useAlerts({
  severity: 'Critical',  // optional
  assetName: 'pump',     // optional
});
```

- **GET** `http://localhost:5185/api/alerts` with query params (empty values omitted)
- **POST** `http://localhost:5185/api/alerts/{id}/acknowledge` with `{ acknowledgedBy: "Plant Engineer" }`
- In-flight GET requests are cancelled when filters change (`AbortController`)
- `acknowledge` optimistically updates local state, then reconciles with the server (rolls back on error)

Types: [`src/types/alert.ts`](src/types/alert.ts)

## Build

```bash
pnpm run build
```
