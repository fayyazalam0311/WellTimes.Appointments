using AggregateService.Models;

namespace AggregateService.Clients
{
    public interface IAuthServiceClient
    {
        Task<IReadOnlyList<UpstreamUserSummary>> GetUserSummariesAsync(
            IReadOnlyCollection<Guid> ids, 
            CancellationToken cancellationToken = default);
    }
}
