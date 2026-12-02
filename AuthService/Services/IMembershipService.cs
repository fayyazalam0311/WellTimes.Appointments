using AuthService.DTOs;

namespace AuthService.Services
{
    public interface IMembershipService
    {
        Task<MembershipResponse> SubscribeAsync(
            Guid userId, 
            SubscribeToPlanRequest request, 
            CancellationToken cancellationToken = default);

        Task<List<MembershipResponse>> GetMineAsync(
            Guid userId, 
            CancellationToken cancellationToken = default);

        Task<MembershipResponse> GetByIdAsync(
            Guid id, 
            Guid requesterId, 
            bool isAdmin, 
            CancellationToken cancellationToken = default);
        
        Task<PagedResponse<MembershipResponse>> GetAllAsync(
            PagingRequest request, 
            CancellationToken cancellationToken = default);
        
        Task<MembershipResponse> UpdateAsync(
            Guid id, 
            UpdateMembershipRequest request, 
            CancellationToken cancellationToken = default);
        
        Task CancelAsync(
            Guid id, 
            Guid requesterId, 
            bool isAdmin, 
            CancellationToken cancellationToken = default);
        
        Task<PagedResponse<MembershipResponse>> SearchAsync(
            MembershipSearchRequest request, 
            CancellationToken cancellationToken = default);
    }
}
