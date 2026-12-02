using AuthService.Data;
using AuthService.Models;
using Dapper;
using Microsoft.Data.SqlClient;

namespace AuthService.Repositories
{
    public class MembershipPlanRepository : IMembershipPlanRepository
    {
        private readonly ISqlConnectionFactory _connectionFactory;

        public MembershipPlanRepository(ISqlConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<MembershipPlanWriteResult> CreateAsync(
            MembershipPlan plan, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            try
            {
                var result = await connection.ExecuteScalarAsync<int>(
                    StoredProcedure.Command(
                        StoredProcedures.MembershipPlans.Create,
                        new
                        {
                            plan.Id,
                            plan.Name,
                            plan.Description,
                            plan.Price,
                            plan.DurationDays,
                            plan.MaxActiveBookings,
                            plan.CreatedAtUtc
                        },
                        cancellationToken: cancellationToken));

                return (MembershipPlanWriteResult)result;
            }
            catch (SqlException exception) when (exception.IsUniqueViolation())
            {
                return MembershipPlanWriteResult.DuplicateName;
            }
        }

        public async Task<MembershipPlan?> GetByIdAsync(
            Guid id, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            return await connection.QuerySingleOrDefaultAsync<MembershipPlan>(
                StoredProcedure.Command(
                    StoredProcedures.MembershipPlans.GetById,
                    new { Id = id },
                    cancellationToken: cancellationToken));
        }

        public async Task<IReadOnlyList<MembershipPlan>> GetAllAsync(
            bool activeOnly, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var plans = await connection.QueryAsync<MembershipPlan>(
                StoredProcedure.Command(
                    StoredProcedures.MembershipPlans.GetAll,
                    new { ActiveOnly = activeOnly },
                    cancellationToken: cancellationToken));

            return plans.AsList();
        }

        public async Task<MembershipPlanWriteResult> UpdateAsync(
            MembershipPlan plan, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            try
            {
                var result = await connection.ExecuteScalarAsync<int>(
                    StoredProcedure.Command(
                        StoredProcedures.MembershipPlans.Update,
                        new
                        {
                            plan.Id,
                            plan.Name,
                            plan.Description,
                            plan.Price,
                            plan.DurationDays,
                            plan.MaxActiveBookings,
                            plan.IsActive,
                            plan.UpdatedAtUtc
                        },
                        cancellationToken: cancellationToken));

                return (MembershipPlanWriteResult)result;
            }
            catch (SqlException exception) when (exception.IsUniqueViolation())
            {
                return MembershipPlanWriteResult.DuplicateName;
            }
        }

        public async Task<MembershipPlanWriteResult> DeleteAsync(
            Guid id, 
            DateTime nowUtc, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var result = await connection.ExecuteScalarAsync<int>(
                StoredProcedure.Command(
                    StoredProcedures.MembershipPlans.Delete,
                    new { Id = id, UpdatedAtUtc = nowUtc },
                    cancellationToken: cancellationToken));

            return (MembershipPlanWriteResult)result;
        }

        public async Task<PagedResult<MembershipPlan>> SearchAsync(
            MembershipPlanSearchCriteria criteria, 
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            using var grid = await connection.QueryMultipleAsync(
                StoredProcedure.Command(
                    StoredProcedures.MembershipPlans.Search,
                    new 
                    { 
                        criteria.Term, 
                        criteria.IsActive, 
                        criteria.Page, 
                        criteria.PageSize 
                    },
                    cancellationToken: cancellationToken));

            var totalCount = await grid.ReadSingleAsync<int>();
            var items = (await grid.ReadAsync<MembershipPlan>()).AsList();

            return new PagedResult<MembershipPlan>
            {
                Items = items,
                TotalCount = totalCount,
                Page = criteria.Page,
                PageSize = criteria.PageSize
            };
        }
    }
}
