using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace AuthService.Data
{
    public sealed class DatabaseHealthCheck : IHealthCheck
    {
        private readonly ISqlConnectionFactory _connectionFactory;

        public DatabaseHealthCheck(ISqlConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<HealthCheckResult> CheckHealthAsync(
            HealthCheckContext context,
            CancellationToken cancellationToken = default)
        {
            try
            {
                await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
                return HealthCheckResult.Healthy();
            }
            catch (Exception exception)
            {
                return HealthCheckResult.Unhealthy(
                    "The database connection could not be opened.",
                    exception);
            }
        }
    }
}
