using AuthService.Models;

namespace AuthService.Repositories
{
    public interface IUserRepository
    {
        // CREATE
        Task AddAsync(
            User user,
            CancellationToken cancellationToken = default);

        // READ
        Task<User?> GetByIdAsync(
            Guid id,
            CancellationToken cancellationToken = default);

        Task<IReadOnlyList<User>> GetAllAsync(
            string? role = null,
            CancellationToken cancellationToken = default);

        Task<User?> GetByEmailAsync(
            string email,
            CancellationToken cancellationToken = default);

        Task<IReadOnlyList<UserSummary>> GetSummariesByIdsAsync(
            IReadOnlyCollection<Guid> ids,
            CancellationToken cancellationToken = default);

        // UPDATE
        Task<UserWriteResult> UpdateAsync(
            Guid id,
            string fullName,
            string email,
            string? passwordHash,
            string role,
            CancellationToken cancellationToken = default);

        // DELETE
        Task<UserWriteResult> DeleteAsync(
            Guid id,
            CancellationToken cancellationToken = default);
    }
}
