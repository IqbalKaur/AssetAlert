using AssetAlert.Models;

namespace AssetAlert.Repositories;

public interface IAlertRepository
{
    IReadOnlyList<Alert> GetAll();
    Alert? GetById(string id);
    Alert? Acknowledge(string id, string acknowledgedBy);
}
