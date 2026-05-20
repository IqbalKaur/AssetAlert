# AssetAlert Frontend

React 19 + TypeScript (Vite) client for the AssetAlert API. Uses MUI for layout and components, and `date-fns` for relative timestamps.

## Prerequisites

- Node.js 18+
- [pnpm](https://pnpm.io/) (recommended) or npm
- API running at http://localhost:5185 ([backend README](../backend/README.md))

## Run

```bash
pnpm install
pnpm dev
```

Use the **moon/sun icon** next to the page title to switch light and dark mode. Your choice is saved in `localStorage` (`assetalert.themeMode`); first visit follows the system preference if nothing is saved.

| Service | URL |
|---------|-----|
| Dev server (Vite) | http://localhost:5173 |
| API | http://localhost:5185 |

CORS is configured on the API for the Vite origin.

## Project structure

```text
frontend/src/
  App.tsx                    # ThemeProvider, light/dark mode, layout shell
  pages/
    AlertsPage.tsx           # Filters, page states, useAlerts wiring
  components/
    ThemeToggle.tsx          # Header dark mode toggle
    FilterBar.tsx            # Severity select + asset search
    AlertsTable.tsx          # MUI data table + acknowledge actions
    AlertsTableSkeleton.tsx  # Loading placeholder (5 rows)
  utils/
    themeStorage.ts          # localStorage for theme preference
    acknowledgedByStorage.ts # sessionStorage for acknowledge name
  api/
    alertsUrl.ts             # buildAlertsUrl — query string for GET /api/alerts
  hooks/
    useAlerts.ts             # Fetch, filter, acknowledge, refetch
    index.ts
  types/
    alert.ts                 # Alert, Severity enum, AlertFilters
  test/
    setup.ts                 # Vitest + @testing-library/jest-dom setup
```

## Features

### Alerts page (`AlertsPage`)

Main screen: title, `FilterBar`, then one of four content states:

| State | When | UI |
|-------|------|-----|
| **Loading** | `loading === true` | `AlertsTableSkeleton` — MUI table with 5 skeleton rows matching column layout |
| **Error** | `error` is set | MUI `Alert` (severity error) with message and **Retry** button |
| **Empty** | Loaded, no error, `alerts.length === 0` | Centered text: "No alerts match your filters." (no table) |
| **Success** | Loaded with results | "Showing N alerts" + `AlertsTable` |

Filters stay visible in every state.

**Debouncing:** Asset name is held in local state; a **300ms** `useEffect` + `setTimeout` debounce updates the value passed to `useAlerts` so the API is not called on every keystroke. Severity changes apply immediately.

### Filter bar (`FilterBar`)

Controlled component:

- **Severity** — MUI `Select`: All, Critical, Warning, Info
- **Asset name** — MUI `TextField` with search `InputAdornment` icon

### Alerts table (`AlertsTable`)

MUI `Table` columns: Severity, Asset name, Message, Detected at, Status, Action.

| Column | Behavior |
|--------|----------|
| **Severity** | `Chip` with color (`error` / `warning` / `info`) and icon (`ErrorOutline`, `WarningAmber`, `InfoOutlined`) |
| **Detected at** | Relative time via `formatDistanceToNow` (date-fns) |
| **Status** | "Open" or "Acknowledged" |
| **Action** | Unacknowledged: **Acknowledge** opens a dialog to enter your name; acknowledged: caption "Acknowledged by X at Y" (formatted date) |

Clicking **Acknowledge** opens an MUI **Dialog** ("Your name" field, Cancel / Confirm). Confirm is disabled until the name is non-empty. Enter submits when valid. The last name you enter is saved in **sessionStorage** for the browser tab and pre-filled the next time you open the dialog.

Acknowledged rows use **0.5 opacity**. Per-row loading uses a `Set` of pending ids; the row button shows `CircularProgress` while that row’s POST is in flight (after Confirm).

### `useAlerts` hook

```typescript
import { useAlerts } from './hooks';

const { alerts, loading, error, acknowledge, refetch } = useAlerts({
  severity: 'Critical',  // optional
  assetName: 'pump',     // optional — use debounced value from the page
});
```

| Return value | Description |
|--------------|-------------|
| `alerts` | Current alert list from the last successful GET |
| `loading` | `true` while a fetch is in progress |
| `error` | Error message string, or `null` |
| `acknowledge(id, acknowledgedBy)` | Optimistic update, then `POST .../acknowledge` with `{ acknowledgedBy: "<name>" }`; no-op if name is empty after trim; rolls back on failure |
| `refetch()` | Re-runs GET with current filters (counter dependency in `useEffect`) |

**Fetch behavior:**

- `GET http://localhost:5185/api/alerts` with query params (empty filters omitted)
- `AbortController` cancels in-flight requests when filters or `refetch` change
- **Retry** on the error state calls `refetch()`

**Types** ([`src/types/alert.ts`](src/types/alert.ts)): `Alert` matches API camelCase JSON; `Severity` enum values `0 | 1 | 2` align with the backend.

## Tests

```bash
pnpm test
```

Runs [Vitest](https://vitest.dev/) in jsdom with React Testing Library. Config: `vite.config.ts` (`test.environment`, `setupFiles` → `src/test/setup.ts`).

| Test file | What it covers |
|-----------|----------------|
| [`src/api/alertsUrl.test.ts`](src/api/alertsUrl.test.ts) | `buildAlertsUrl` encodes `severity` and `assetName` into the query string |
| [`src/hooks/useAlerts.test.tsx`](src/hooks/useAlerts.test.tsx) | `useAlerts` loads alerts on mount (mocked `fetch`, asserts URL and `AbortSignal`) |

Production builds exclude `*.test.ts(x)` via `tsconfig.app.json`.

## Build

```bash
pnpm run build
```

Output in `dist/`. Use `pnpm preview` to serve the production build locally.

## Dependencies

- React 19, Vite 6, TypeScript
- MUI (`@mui/material`, `@mui/icons-material`, Emotion)
- `date-fns`
- Dev: Vitest, jsdom, `@testing-library/react`, `@testing-library/jest-dom`

## Next steps

- Environment variable for API base URL (e.g. `VITE_API_URL`)
