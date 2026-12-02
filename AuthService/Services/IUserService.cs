using AuthService.DTOs;

namespace AuthService.Services
{
    public interface IUserService
    {
        // CREATE
        Task<UserResponse> CreateAsync(
            RegisterRequest request,
            string role,
            CancellationToken cancellationToken = default);

        // READ
        Task<List<UserResponse>> GetAllAsync(
            string? role = null,
            CancellationToken cancellationToken = default);

        Task<UserResponse> GetByIdAsync(
            Guid id,
            CancellationToken cancellationToken = default);

        // UPDATE
        Task<UserResponse> UpdateAsync(
            Guid id,
            UpdateUserRequest request,
            CancellationToken cancellationToken = default);

        // DELETE
        Task DeleteAsync(
            Guid id,
            CancellationToken cancellationToken = default);
    }
}
