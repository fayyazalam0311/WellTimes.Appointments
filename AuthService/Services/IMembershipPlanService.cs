using AuthService.DTOs;

namespace AuthService.Services
{
    public interface IMembershipPlanService
    {
        Task<MembershipPlanResponse> CreateAsync(
            CreateMembershipPlanRequest request, 
            CancellationToken cancellationToken = default);

        Task<List<MembershipPlanResponse>> GetAllAsync(
            bool includeInactive, 
            CancellationToken cancellationToken = default);

        Task<MembershipPlanResponse> GetByIdAsync(
            Guid id, 
            CancellationToken cancellationToken = default);

        Task<MembershipPlanResponse> UpdateAsync(
            Guid id, 
            UpdateMembershipPlanRequest request, 
            CancellationToken cancellationToken = default);

        Task DeleteAsync(
            Guid id, 
            CancellationToken cancellationToken = default);

        Task<PagedResponse<MembershipPlanResponse>> SearchAsync(
            MembershipPlanSearchRequest request, 
            CancellationToken cancellationToken = default);
    }

}
