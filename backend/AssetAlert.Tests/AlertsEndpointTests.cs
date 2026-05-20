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

    [Fact]
    public async Task Acknowledge_UnacknowledgedAlert_ReturnsOkWithUpdatedFields()
    {
        var listResponse = await _client.GetAsync("/api/alerts");
        var alerts = await listResponse.Content.ReadFromJsonAsync<List<Alert>>(JsonOptions);
        var unacknowledged = alerts!.First(a => !a.Acknowledged);

        var response = await _client.PostAsJsonAsync(
            $"/api/alerts/{unacknowledged.Id}/acknowledge",
            new AcknowledgeRequest("ops@plant.local"));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var updated = await response.Content.ReadFromJsonAsync<Alert>(JsonOptions);
        Assert.NotNull(updated);
        Assert.True(updated.Acknowledged);
        Assert.NotNull(updated.AcknowledgedAt);
        Assert.Equal("ops@plant.local", updated.AcknowledgedBy);
    }

    [Fact]
    public async Task Acknowledge_AlreadyAcknowledged_IsIdempotent()
    {
        var listResponse = await _client.GetAsync("/api/alerts");
        var alerts = await listResponse.Content.ReadFromJsonAsync<List<Alert>>(JsonOptions);
        var acknowledged = alerts!.First(a => a.Acknowledged);

        var first = await _client.PostAsJsonAsync(
            $"/api/alerts/{acknowledged.Id}/acknowledge",
            new AcknowledgeRequest("someone@plant.local"));
        var second = await _client.PostAsJsonAsync(
            $"/api/alerts/{acknowledged.Id}/acknowledge",
            new AcknowledgeRequest("someone@plant.local"));

        Assert.Equal(HttpStatusCode.OK, first.StatusCode);
        Assert.Equal(HttpStatusCode.OK, second.StatusCode);

        var firstAlert = await first.Content.ReadFromJsonAsync<Alert>(JsonOptions);
        var secondAlert = await second.Content.ReadFromJsonAsync<Alert>(JsonOptions);

        Assert.Equal(firstAlert!.AcknowledgedAt, secondAlert!.AcknowledgedAt);
        Assert.Equal(firstAlert.AcknowledgedBy, secondAlert.AcknowledgedBy);
        Assert.Equal(acknowledged.AcknowledgedAt, secondAlert.AcknowledgedAt);
        Assert.Equal(acknowledged.AcknowledgedBy, secondAlert.AcknowledgedBy);
    }

    [Fact]
    public async Task Acknowledge_UnknownId_ReturnsNotFoundProblem()
    {
        var response = await _client.PostAsJsonAsync(
            $"/api/alerts/{Guid.NewGuid()}/acknowledge",
            new AcknowledgeRequest("ops@plant.local"));

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);

        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(JsonOptions);
        Assert.Equal("Alert not found", problem.GetProperty("title").GetString());
    }

    [Fact]
    public async Task Acknowledge_InvalidId_ReturnsNotFound()
    {
        var response = await _client.PostAsJsonAsync(
            "/api/alerts/not-a-guid/acknowledge",
            new AcknowledgeRequest("ops@plant.local"));

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
