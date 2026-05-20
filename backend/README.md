# AssetAlert API

.NET 8 Web API for asset operational alerts. Data is held in memory and seeded with 20 alerts at startup. No database yet.

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)

## Run

```bash
dotnet run
```

| Profile | URLs |
|---------|------|
| HTTP | http://localhost:5185 |
| HTTPS | https://localhost:7164, http://localhost:5185 |

Swagger UI (Development only): `/swagger`

CORS allows the frontend dev server at `http://localhost:5173`.

## Project structure

```text
backend/
  Controllers/
    AlertsController.cs       # GET list, POST acknowledge
  Models/
    Alert.cs
    AcknowledgeRequest.cs
    Severity.cs
  Repositories/
    IAlertRepository.cs
    InMemoryAlertRepository.cs
  AssetAlert.Tests/           # Integration tests (WebApplicationFactory)
  Program.cs
```

## Domain model

**`Alert`** — immutable record:

| Property | Type |
|----------|------|
| `Id` | `string` (GUID) |
| `AssetName` | `string` |
| `Severity` | `Severity` |
| `Message` | `string` |
| `DetectedAt` | `DateTimeOffset` |
| `Acknowledged` | `bool` |
| `AcknowledgedAt` | `DateTimeOffset?` |
| `AcknowledgedBy` | `string?` |

**`Severity`**: `Critical`, `Warning`, `Info`

JSON uses camelCase property names. `severity` is serialized as a numeric enum (`0` = Critical, `1` = Warning, `2` = Info).

## Repository

`IAlertRepository` is registered as a singleton:

```csharp
builder.Services.AddSingleton<IAlertRepository, InMemoryAlertRepository>();
```

| Method | Behavior |
|--------|----------|
| `GetAll()` | All alerts, newest `DetectedAt` first (delegates to `GetFiltered`) |
| `GetFiltered(severity, assetName)` | Optional filters: exact severity match (case-insensitive parse); case-insensitive **contains** on `AssetName` |
| `GetById(id)` | Single alert, or `null` if missing or invalid GUID |
| `Acknowledge(id, acknowledgedBy)` | Sets `Acknowledged`, `AcknowledgedAt` (UTC now), `AcknowledgedBy`; **idempotent** if already acknowledged; `null` if not found |

`InMemoryAlertRepository` seeds **20 alerts** on construction: mixed severities, asset names such as "Generator 3-A" and "Pump Unit 7", `DetectedAt` within the last 14 days, and several pre-acknowledged entries. Mutations are thread-safe via locking.

## API endpoints

### `GET /api/alerts`

List alerts with optional query filters.

| Query param | Type | Behavior |
|-------------|------|----------|
| `severity` | string, optional | `Critical`, `Warning`, or `Info` (case-insensitive) |
| `assetName` | string, optional | Case-insensitive substring match on asset name |

| Response | When |
|----------|------|
| **200** | JSON array of alerts |
| **400** | Invalid `severity` — RFC 7807 problem detail (`title`: "Invalid severity") |

### `POST /api/alerts/{id}/acknowledge`

Acknowledge an alert by id.

**Body** (JSON, optional):

```json
{ "acknowledgedBy": "ops@plant.local" }
```

| Response | When |
|----------|------|
| **200** | Updated alert JSON |
| **404** | Unknown id or invalid GUID — problem detail (`title`: "Alert not found") |

**Idempotent:** A second POST on an already-acknowledged alert returns **200** with the existing acknowledgment fields unchanged (no new timestamp or `acknowledgedBy` overwrite).

### Examples

```bash
curl http://localhost:5185/api/alerts
curl "http://localhost:5185/api/alerts?severity=Critical"
curl "http://localhost:5185/api/alerts?assetName=pump"
curl -X POST http://localhost:5185/api/alerts/{id}/acknowledge \
  -H "Content-Type: application/json" \
  -d "{\"acknowledgedBy\":\"ops@plant.local\"}"
```

## Tests

```bash
dotnet test AssetAlert.Tests/AssetAlert.Tests.csproj
```

Integration tests cover:

- List returns 20 alerts; `severity=Critical` and `assetName=pump` filters
- Invalid severity returns **400** problem JSON
- Acknowledge sets fields; repeat POST is idempotent (**200**)
- Unknown or invalid id returns **404** problem JSON

## Build

```bash
dotnet build
```

## Configuration

- `appsettings.json` — logging and host defaults
- `appsettings.Development.json` — development overrides
- `Properties/launchSettings.json` — local URLs and Swagger launch
- `Program.cs` — controllers, Swagger, CORS for `http://localhost:5173`, singleton repository

## Next steps

- Persistent storage replacing the in-memory repository
- Authentication for acknowledge actions
