using AssetAlert.Models;

namespace AssetAlert.Repositories;

public interface IAlertRepository
{
    IReadOnlyList<Alert> GetAll();
    IReadOnlyList<Alert> GetFiltered(string? severity, string? assetName);
    Alert? GetById(string id);
    Alert? Acknowledge(string id, string? acknowledgedBy);
}
