using System.Data.Common;

namespace AppointmentService.Data
{
    public interface ISqlConnectionFactory
    {
        Task<DbConnection> CreateOpenConnectionAsync(CancellationToken cancellationToken = default);

    }
}
