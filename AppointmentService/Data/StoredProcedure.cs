using System.Data;
using System.Data.Common;
using Dapper;

namespace AppointmentService.Data
{
    public static class StoredProcedure
    {
        public static CommandDefinition Command(
            string name,
            object? parameters = null,
            DbTransaction? transaction = null,
            CancellationToken cancellationToken = default)
        {
            return new CommandDefinition(
                name,
                parameters,
                transaction,
                commandType: CommandType.StoredProcedure,
                cancellationToken: cancellationToken);
        }

    }
}
