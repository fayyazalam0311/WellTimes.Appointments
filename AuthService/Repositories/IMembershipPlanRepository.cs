using AuthService.Models;

namespace AuthService.Repositories
{
    public interface IMembershipPlanRepository
    {
        Task<MembershipPlanWriteResult> CreateAsync(
            MembershipPlan plan, 
            CancellationToken cancellationToken = default);
        
        Task<MembershipPlan?> GetByIdAsync(
            Guid id, 
            CancellationToken cancellationToken = default);
        
        Task<IReadOnlyList<MembershipPlan>> GetAllAsync(
            bool activeOnly, 
            CancellationToken cancellationToken = default);
        
        Task<MembershipPlanWriteResult> UpdateAsync(
            MembershipPlan plan, 
            CancellationToken cancellationToken = default);
        
        Task<MembershipPlanWriteResult> DeleteAsync(
            Guid id, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default);
        
        Task<PagedResult<MembershipPlan>> SearchAsync(
            MembershipPlanSearchCriteria criteria, 
            CancellationToken cancellationToken = default);
    }
}
