using AuthService.Models;

namespace AuthService.Repositories
{
    public interface IMembershipRepository
    {
        Task<MembershipWriteResult> CreateAsync(
            Guid id, 
            Guid userId, 
            Guid planId, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default);

        Task<MembershipDetail?> GetByIdAsync(
            Guid id, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default);

        Task<IReadOnlyList<MembershipDetail>> GetByUserAsync(
            Guid userId, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default);

        Task<PagedResult<MembershipDetail>> GetAllAsync(
            int page, 
            int pageSize, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default);
        Task<MembershipWriteResult> UpdateAsync(
            Guid id, 
            Guid planId, 
            DateTime endDateUtc, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default);
        Task<MembershipWriteResult> CancelAsync(
            Guid id, 
            Guid? userId, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default);
        Task<PagedResult<MembershipDetail>> SearchAsync(
            MembershipSearchCriteria criteria, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default);
    }
}

