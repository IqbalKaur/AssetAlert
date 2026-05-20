using AssetAlert.Models;

namespace AssetAlert.Repositories;

public sealed class InMemoryAlertRepository : IAlertRepository
{
    private readonly Dictionary<string, Alert> _alerts;
    private readonly object _lock = new();

    public InMemoryAlertRepository()
    {
        _alerts = SeedAlerts().ToDictionary(a => a.Id);
    }

    public IReadOnlyList<Alert> GetAll() => GetFiltered(null, null);

    public IReadOnlyList<Alert> GetFiltered(string? severity, string? assetName)
    {
        lock (_lock)
        {
            IEnumerable<Alert> query = _alerts.Values;

            if (!string.IsNullOrWhiteSpace(severity) &&
                Enum.TryParse<Severity>(severity, ignoreCase: true, out var severityValue))
            {
                query = query.Where(a => a.Severity == severityValue);
            }

            if (!string.IsNullOrWhiteSpace(assetName))
            {
                query = query.Where(a =>
                    a.AssetName.Contains(assetName, StringComparison.OrdinalIgnoreCase));
            }

            return query
                .OrderByDescending(a => a.DetectedAt)
                .ToList();
        }
    }

    public Alert? GetById(string id)
    {
        if (!Guid.TryParse(id, out _))
            return null;

        lock (_lock)
        {
            return _alerts.TryGetValue(id, out var alert) ? alert : null;
        }
    }

    public Alert? Acknowledge(string id, string acknowledgedBy)
    {
        if (!Guid.TryParse(id, out _))
            return null;

        lock (_lock)
        {
            if (!_alerts.TryGetValue(id, out var alert))
                return null;

            if (alert.Acknowledged)
                return alert;

            var updated = alert with
            {
                Acknowledged = true,
                AcknowledgedAt = DateTimeOffset.UtcNow,
                AcknowledgedBy = acknowledgedBy
            };

            _alerts[id] = updated;
            return updated;
        }
    }

    private static List<Alert> SeedAlerts()
    {
        var now = DateTimeOffset.UtcNow;

        return
        [
            new Alert(
                Guid.NewGuid().ToString(),
                "Generator 3-A",
                Severity.Critical,
                "Overtemperature threshold exceeded (98.2°C)",
                now.AddDays(-1).AddHours(-4),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "Pump Unit 7",
                Severity.Critical,
                "Seal failure detected — immediate shutdown required",
                now.AddDays(-2).AddHours(-6),
                true,
                now.AddDays(-2).AddHours(-5),
                "ops@plant.local"),

            new Alert(
                Guid.NewGuid().ToString(),
                "Compressor 12-B",
                Severity.Critical,
                "Discharge pressure below minimum (42 psi)",
                now.AddDays(-4).AddHours(-2),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "Transformer T-09",
                Severity.Critical,
                "Load imbalance exceeds 15% on phase B",
                now.AddDays(-6).AddHours(-8),
                true,
                now.AddDays(-6).AddHours(-7),
                "j.smith@plant.local"),

            new Alert(
                Guid.NewGuid().ToString(),
                "Generator 3-A",
                Severity.Critical,
                "Vibration amplitude spike (12.4 mm/s RMS)",
                now.AddDays(-9).AddHours(-3),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "HVAC Zone 4",
                Severity.Critical,
                "Coolant leak sensor triggered in main loop",
                now.AddDays(-12).AddHours(-1),
                true,
                now.AddDays(-12),
                "ops@plant.local"),

            new Alert(
                Guid.NewGuid().ToString(),
                "Pump Unit 7",
                Severity.Warning,
                "Flow rate deviation (+8%) from setpoint",
                now.AddDays(-0).AddHours(-10),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "Compressor 12-B",
                Severity.Warning,
                "Oil filter differential pressure elevated",
                now.AddDays(-1).AddHours(-14),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "HVAC Zone 4",
                Severity.Warning,
                "Return air temperature trending high (26.8°C)",
                now.AddDays(-3).AddHours(-5),
                true,
                now.AddDays(-3).AddHours(-4),
                "m.chen@plant.local"),

            new Alert(
                Guid.NewGuid().ToString(),
                "Transformer T-09",
                Severity.Warning,
                "Insulation resistance test due within 48 hours",
                now.AddDays(-5).AddHours(-11),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "Generator 3-A",
                Severity.Warning,
                "Fuel level below 25% — refill scheduled",
                now.AddDays(-7).AddHours(-2),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "Pump Unit 7",
                Severity.Warning,
                "Motor bearing temperature elevated (72°C)",
                now.AddDays(-8).AddHours(-16),
                true,
                now.AddDays(-8).AddHours(-15),
                "ops@plant.local"),

            new Alert(
                Guid.NewGuid().ToString(),
                "Compressor 12-B",
                Severity.Warning,
                "Runtime hours approaching major service interval",
                now.AddDays(-10).AddHours(-7),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "HVAC Zone 4",
                Severity.Warning,
                "Filter replacement recommended (pressure drop 1.2 inH2O)",
                now.AddDays(-13).AddHours(-4),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "Transformer T-09",
                Severity.Info,
                "Routine thermal scan completed — no anomalies",
                now.AddDays(-2).AddHours(-1),
                true,
                now.AddDays(-2),
                "j.smith@plant.local"),

            new Alert(
                Guid.NewGuid().ToString(),
                "Generator 3-A",
                Severity.Info,
                "Scheduled maintenance window starts in 72 hours",
                now.AddDays(-4).AddHours(-9),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "Pump Unit 7",
                Severity.Info,
                "Firmware update available (v2.4.1)",
                now.AddDays(-6).AddHours(-14),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "Compressor 12-B",
                Severity.Info,
                "Daily performance report generated successfully",
                now.AddDays(-8).AddHours(-5),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "HVAC Zone 4",
                Severity.Info,
                "Humidity setpoint adjusted per seasonal profile",
                now.AddDays(-11).AddHours(-10),
                true,
                now.AddDays(-11).AddHours(-9),
                "m.chen@plant.local"),

            new Alert(
                Guid.NewGuid().ToString(),
                "Transformer T-09",
                Severity.Info,
                "Connection to SCADA gateway restored",
                now.AddDays(-14).AddHours(-3),
                false, null, null),

            new Alert(
                Guid.NewGuid().ToString(),
                "Pump Unit 7",
                Severity.Info,
                "Calibration certificate expires in 30 days",
                now.AddDays(-0).AddHours(-2),
                false, null, null)
        ];
    }
}
