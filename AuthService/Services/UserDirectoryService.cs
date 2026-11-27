using AuthService.DTOs;
using AuthService.Exceptions;
using AuthService.Repositories;


namespace AuthService.Services
{
    public class UserDirectoryService : IUserDirectoryService
    {
        private const int MaxIdsPerRequest = 50;

        private readonly IUserRepository _userRepository;

        public UserDirectoryService(IUserRepository userRepository)
        {
            _userRepository = userRepository;
        }

        public async Task<List<UserSummaryResponse>> GetSummariesAsync(
            IReadOnlyCollection<Guid> ids, 
            CancellationToken cancellationToken = default)
        {
            var distinctIds = ids.Distinct().ToList();

            if (distinctIds.Count == 0)
            {
                throw new InvalidRequestException(
                    "Provide at least one user id.");
            }

            if (distinctIds.Count > MaxIdsPerRequest)
            {
                throw new InvalidRequestException(
                    $"You can look up at most {MaxIdsPerRequest} users at a time.");
            }

            var summaries = await _userRepository
                .GetSummariesByIdsAsync(distinctIds, cancellationToken);

            return summaries
                .Select(summary => new UserSummaryResponse
                {
                    Id = summary.Id,
                    FullName = summary.FullName,
                    Email = summary.Email,
                    Role = summary.Role
                })
                .ToList();
        }

    }
}
