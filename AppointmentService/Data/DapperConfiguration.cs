using Dapper;

namespace AppointmentService.Data
{
    public class DapperConfiguration
    {
        public static void Register()
        {
            SqlMapper.AddTypeHandler(new UtcDateTimeTypeHandler());
        }
    }
}
