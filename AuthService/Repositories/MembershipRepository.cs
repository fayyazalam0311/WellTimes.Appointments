using AuthService.Data;
using AuthService.Models;
using Dapper;
using Microsoft.Data.SqlClient;

namespace AuthService.Repositories
{
    public class MembershipRepository : IMembershipRepository
    {
        private readonly ISqlConnectionFactory _connectionFactory;

        public MembershipRepository(ISqlConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<MembershipWriteResult> CreateAsync(
            Guid id, 
            Guid userId, 
            Guid planId, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            try
            {
                var result = await connection.ExecuteScalarAsync<int>(
                    StoredProcedure.Command(
                        StoredProcedures.Memberships.Create,
                        new { Id = id, UserId = userId, PlanId = planId, NowUtc = nowUtc },
                        cancellationToken: cancellationToken));

                return (MembershipWriteResult)result;
            }
            catch (SqlException exception) when (exception.IsUniqueViolation())
            {
                return MembershipWriteResult.AlreadyActive;
            }
        }

        public async Task<MembershipDetail?> GetByIdAsync(
            Guid id, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            return await connection.QuerySingleOrDefaultAsync<MembershipDetail>(
                StoredProcedure.Command(
                    StoredProcedures.Memberships.GetById,
                    new 
                    { 
                        Id = id, 
                        NowUtc = nowUtc
                    },
                    cancellationToken: cancellationToken));
        }

        public async Task<IReadOnlyList<MembershipDetail>> GetByUserAsync(
            Guid userId, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var memberships = await connection.QueryAsync<MembershipDetail>(
                StoredProcedure.Command(
                    StoredProcedures.Memberships.GetByUser,
                    new 
                    { 
                        UserId = userId, 
                        NowUtc = nowUtc 
                    },
                    cancellationToken: cancellationToken));

            return memberships.AsList();
        }

        public async Task<PagedResult<MembershipDetail>> GetAllAsync(
            int page, 
            int pageSize, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            using var grid = await connection.QueryMultipleAsync(
                StoredProcedure.Command(
                    StoredProcedures.Memberships.GetAll,
                    new 
                    { 
                        Page = page, 
                        PageSize = pageSize, 
                        NowUtc = nowUtc 
                    },
                    cancellationToken: cancellationToken));

            var totalCount = await grid.ReadSingleAsync<int>();
            var items = (await grid.ReadAsync<MembershipDetail>()).AsList();

            return new PagedResult<MembershipDetail> 
            { Items = items, 
                TotalCount = totalCount, 
                Page = page, 
                PageSize = pageSize 
            };
        }

        public async Task<MembershipWriteResult> UpdateAsync(
            Guid id, 
            Guid planId, 
            DateTime endDateUtc, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            try
            {
                var result = await connection.ExecuteScalarAsync<int>(
                    StoredProcedure.Command(
                        StoredProcedures.Memberships.Update,
                        new 
                        { 
                            Id = id, 
                            PlanId = planId, 
                            EndDateUtc = endDateUtc, 
                            NowUtc = nowUtc 
                        },
                        cancellationToken: cancellationToken));

                return (MembershipWriteResult)result;
            }
            catch (SqlException exception) when (exception.IsUniqueViolation())
            {
                return MembershipWriteResult.AlreadyActive;
            }
        }

        public async Task<MembershipWriteResult> CancelAsync(
            Guid id, 
            Guid? userId, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var result = await connection.ExecuteScalarAsync<int>(
                StoredProcedure.Command(
                    StoredProcedures.Memberships.Cancel,
                    new 
                    { 
                        Id = id, 
                        UserId = userId, 
                        NowUtc = nowUtc 
                    },
                    cancellationToken: cancellationToken));

            return (MembershipWriteResult)result;
        }

        public async Task<PagedResult<MembershipDetail>> SearchAsync(
            MembershipSearchCriteria criteria, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            using var grid = await connection.QueryMultipleAsync(
                StoredProcedure.Command(
                    StoredProcedures.Memberships.Search,
                    new
                    {
                        criteria.Term,
                        Status = criteria.Status?.ToString(),
                        criteria.PlanId,
                        criteria.Page,
                        criteria.PageSize,
                        NowUtc = nowUtc
                    },
                    cancellationToken: cancellationToken));

            var totalCount = await grid.ReadSingleAsync<int>();
            var items = (await grid.ReadAsync<MembershipDetail>()).AsList();

            return new PagedResult<MembershipDetail>
            {
                Items = items,
                TotalCount = totalCount,
                Page = criteria.Page,
                PageSize = criteria.PageSize
            };
        }
    }
}
