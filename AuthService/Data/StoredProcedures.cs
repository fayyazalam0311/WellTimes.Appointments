namespace AuthService.Data
{
    public static class StoredProcedures
    {
        public static class Users
        {
            public const string Create = "dbo.usp_Users_Create";
            public const string GetByEmail = "dbo.usp_Users_GetByEmail";
            public const string GetSummariesByIds = "dbo.usp_Users_GetSummariesByIds";
        }
    }
}
