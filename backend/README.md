# AssetAlert API

.NET 8 Web API for asset operational alerts. Data is held in memory and seeded with 20 alerts at startup. Exposes list and acknowledge endpoints; no database yet.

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

## Project structure

```text
backend/
  Models/
    Alert.cs              # Alert record
    AcknowledgeRequest.cs # POST acknowledge body
    Severity.cs           # Critical | Warning | Info
  Repositories/
    IAlertRepository.cs
    InMemoryAlertRepository.cs   # Singleton, 20 seeded alerts
  Program.cs                     # DI registration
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

## Repository

`IAlertRepository` is registered as a singleton:

```csharp
builder.Services.AddSingleton<IAlertRepository, InMemoryAlertRepository>();
```

| Method | Behavior |
|--------|----------|
| `GetAll()` | All alerts, newest `DetectedAt` first |
| `GetFiltered(severity, assetName)` | Filtered list; case-insensitive asset name contains; exact severity match |
| `GetById(id)` | Single alert, or `null` if missing or invalid GUID |
| `Acknowledge(id, acknowledgedBy)` | Sets acknowledgment fields; idempotent if already acknowledged; `null` if not found |

`InMemoryAlertRepository` seeds **20 alerts** on construction: mixed severities, asset names such as "Generator 3-A" and "Pump Unit 7", `DetectedAt` within the last 14 days, and several pre-acknowledged entries. Mutations are thread-safe via locking.

## API

| Method | Path | Params / body |
|--------|------|----------------|
| GET | `/api/alerts` | Query: `severity` (optional), `assetName` (optional) |
| POST | `/api/alerts/{id}/acknowledge` | Body: `{ "acknowledgedBy": "..." }` (optional) |

Examples (with API running on http://localhost:5185):

```bash
curl http://localhost:5185/api/alerts
curl "http://localhost:5185/api/alerts?severity=Critical"
curl "http://localhost:5185/api/alerts?assetName=pump"
curl -X POST http://localhost:5185/api/alerts/{id}/acknowledge \
  -H "Content-Type: application/json" \
  -d "{\"acknowledgedBy\":\"ops@plant.local\"}"
```

Invalid `severity` on GET returns **400** with a problem details body. Unknown or invalid alert `id` on POST returns **404** with a problem details body. Acknowledge is idempotent — calling POST twice on the same alert returns **200** with unchanged acknowledgment fields.

## Tests

```bash
dotnet test AssetAlert.Tests/AssetAlert.Tests.csproj
```

Integration tests cover: list/filter behavior, acknowledge success and idempotency, and **404** for missing or invalid ids.

## Build

```bash
dotnet build
```

## Configuration

- `appsettings.json` — logging and host defaults
- `appsettings.Development.json` — development overrides
- `Properties/launchSettings.json` — local URLs and Swagger launch

## Next steps

- `frontend/` client consuming the API
- Persistent storage replacing the in-memory repository
