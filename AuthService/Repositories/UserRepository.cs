using AuthService.Data;
using AuthService.Exceptions;
using AuthService.Models;
using Dapper;
using Microsoft.Data.SqlClient;

namespace AuthService.Repositories
{
    public class UserRepository : IUserRepository
    {
        private const int UniqueIndexViolation = 2601;
        private const int UniqueConstraintViolation = 2627;

        private readonly ISqlConnectionFactory _connectionFactory;

        public UserRepository(ISqlConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<User?> GetByEmailAsync(
            string email, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            return await connection.QuerySingleOrDefaultAsync<User>(
                StoredProcedure.Command(
                    StoredProcedures.Users.GetByEmail,
                    new { Email = email },
                    cancellationToken: cancellationToken));
        }

        public async Task AddAsync(
            User user, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            try
            {
                await connection.ExecuteAsync(
                    StoredProcedure.Command(
                        StoredProcedures.Users.Create,
                        new { user.Id, user.FullName, user.Email, user.PasswordHash, user.Role, user.CreatedAtUtc },
                        cancellationToken: cancellationToken));
            }
            catch (SqlException exception) when (exception.Number is UniqueIndexViolation or UniqueConstraintViolation)
            {
                throw new EmailAlreadyExistsException(user.Email);
            }
        }
        public async Task<IReadOnlyList<UserSummary>> GetSummariesByIdsAsync(
            IReadOnlyCollection<Guid> ids, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var summaries = await connection.QueryAsync<UserSummary>(
                StoredProcedure.Command(
                    StoredProcedures.Users.GetSummariesByIds,
                    new { Ids = string.Join(',', ids) },
                    cancellationToken: cancellationToken));

            return summaries.AsList();
        }
    }
}