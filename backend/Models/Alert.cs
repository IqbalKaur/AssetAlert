namespace AssetAlert.Models;

public record Alert(
    string Id,
    string AssetName,
    Severity Severity,
    string Message,
    DateTimeOffset DetectedAt,
    bool Acknowledged,
    DateTimeOffset? AcknowledgedAt,
    string? AcknowledgedBy);
