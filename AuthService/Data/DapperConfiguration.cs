using Dapper;

namespace AuthService.Data
{
    public class DapperConfiguration
    {
        public static void Register()
        {
            SqlMapper.AddTypeHandler(new UtcDateTimeTypeHandler());
        }
    }
}
