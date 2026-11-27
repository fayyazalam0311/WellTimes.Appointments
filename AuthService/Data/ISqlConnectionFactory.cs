using System.Data.Common;

namespace AuthService.Data
{
    public interface ISqlConnectionFactory
    {
        Task<DbConnection> CreateOpenConnectionAsync(CancellationToken cancellationToken = default);

    }
}
