using AssetAlert.Models;
using AssetAlert.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace AssetAlert.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AlertsController : ControllerBase
{
    private readonly IAlertRepository _repository;

    public AlertsController(IAlertRepository repository)
    {
        _repository = repository;
    }

    [HttpGet]
    public ActionResult<IReadOnlyList<Alert>> GetAlerts(
        [FromQuery] string? severity,
        [FromQuery] string? assetName)
    {
        if (!string.IsNullOrWhiteSpace(severity) &&
            !Enum.TryParse<Severity>(severity, ignoreCase: true, out _))
        {
            return Problem(
                detail: $"Invalid severity value '{severity}'. Valid values are: Critical, Warning, Info.",
                statusCode: StatusCodes.Status400BadRequest,
                title: "Invalid severity");
        }

        return Ok(_repository.GetFiltered(severity, assetName));
    }
}
