using AggregateService.Models;

namespace AggregateService.Clients
{
    public sealed class AuthServiceClient : IAuthServiceClient
    {
        private const string ServiceName = "AuthService";
        private const int BatchSize = 50;

        private readonly HttpClient _httpClient;

        public AuthServiceClient(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        public async Task<IReadOnlyList<UpstreamUserSummary>> GetUserSummariesAsync(
            IReadOnlyCollection<Guid> ids, 
            CancellationToken cancellationToken = default)
        {
            var results = new List<UpstreamUserSummary>();

            foreach (var batch in ids.Distinct().Chunk(BatchSize))
            {
                var query = string.Join('&', batch.Select(id => $"ids={id}"));

                var summaries = await UpstreamHttp.GetAsync<List<UpstreamUserSummary>>(
                    _httpClient, ServiceName, $"api/internal/users?{query}", passThroughClientErrors: false, cancellationToken);

                results.AddRange(summaries);
            }

            return results;
        }
    }
}
