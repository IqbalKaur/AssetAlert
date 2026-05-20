using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AssetAlert.Models;
using Xunit;

namespace AssetAlert.Tests;

public class AlertsEndpointTests : IClassFixture<AssetAlertWebApplicationFactory>
{
    private readonly HttpClient _client;
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public AlertsEndpointTests(AssetAlertWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GetAlerts_ReturnsAllTwenty()
    {
        var response = await _client.GetAsync("/api/alerts");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var alerts = await response.Content.ReadFromJsonAsync<List<Alert>>(JsonOptions);
        Assert.NotNull(alerts);
        Assert.Equal(20, alerts.Count);
    }

    [Fact]
    public async Task GetAlerts_WithSeverityCritical_ReturnsOnlyCritical()
    {
        var response = await _client.GetAsync("/api/alerts?severity=Critical");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var alerts = await response.Content.ReadFromJsonAsync<List<Alert>>(JsonOptions);
        Assert.NotNull(alerts);
        Assert.Equal(6, alerts.Count);
        Assert.All(alerts, a => Assert.Equal(Severity.Critical, a.Severity));
    }

    [Fact]
    public async Task GetAlerts_WithAssetNamePump_IsCaseInsensitiveMatch()
    {
        var response = await _client.GetAsync("/api/alerts?assetName=pump");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var alerts = await response.Content.ReadFromJsonAsync<List<Alert>>(JsonOptions);
        Assert.NotNull(alerts);
        Assert.NotEmpty(alerts);
        Assert.All(alerts, a =>
            Assert.Contains("pump", a.AssetName, StringComparison.OrdinalIgnoreCase));
        Assert.Contains(alerts, a => a.AssetName == "Pump Unit 7");
    }

    [Fact]
    public async Task GetAlerts_WithInvalidSeverity_ReturnsBadRequestProblemDetails()
    {
        var response = await _client.GetAsync("/api/alerts?severity=NotARealSeverity");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);

        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(JsonOptions);
        Assert.Equal("Invalid severity", problem.GetProperty("title").GetString());
    }
}
