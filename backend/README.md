# AssetAlert API

.NET 8 minimal Web API for asset operational alerts. Data is held in memory and seeded at startup; no database or alert HTTP routes yet.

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
    Alert.cs       # Alert record
    Severity.cs    # Critical | Warning | Info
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
| `GetById(id)` | Single alert, or `null` if missing or invalid GUID |
| `Acknowledge(id, acknowledgedBy)` | Sets acknowledgment fields; idempotent if already acknowledged; `null` if not found |

`InMemoryAlertRepository` seeds **20 alerts** on construction: mixed severities, asset names such as "Generator 3-A" and "Pump Unit 7", `DetectedAt` within the last 14 days, and several pre-acknowledged entries. Mutations are thread-safe via locking.

## Build

```bash
dotnet build
```

## Configuration

- `appsettings.json` — logging and host defaults
- `appsettings.Development.json` — development overrides
- `Properties/launchSettings.json` — local URLs and Swagger launch

## Next steps

- Minimal API or controller endpoints for list, get-by-id, and acknowledge
- `frontend/` client consuming the API
- Persistent storage replacing the in-memory repository
