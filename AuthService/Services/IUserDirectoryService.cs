using AuthService.DTOs;

namespace AuthService.Services
{
    public interface IUserDirectoryService
    {
        Task<List<UserSummaryResponse>> GetSummariesAsync(
            IReadOnlyCollection<Guid> ids, 
            CancellationToken cancellationToken = default);

    }
}
