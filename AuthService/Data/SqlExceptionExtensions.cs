using Microsoft.Data.SqlClient;

namespace AuthService.Data
{
    public static class SqlExceptionExtensions
    {
        private const int UniqueIndexViolation = 2601;
        private const int UniqueConstraintViolation = 2627;

        public static bool IsUniqueViolation(this SqlException exception) =>
            exception.Number is UniqueIndexViolation or UniqueConstraintViolation;
    }
}
