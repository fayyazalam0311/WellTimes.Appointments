namespace AuthService.Data;

public static class StoredProcedures
{
    public static class Users
    {
        public const string Create = "dbo.usp_Users_Create";
        public const string GetById = "dbo.usp_Users_GetById";
        public const string GetAll = "dbo.usp_Users_GetAll";
        public const string GetByEmail = "dbo.usp_Users_GetByEmail";
        public const string GetSummariesByIds = "dbo.usp_Users_GetSummariesByIds";
        public const string Update = "dbo.usp_Users_Update";
        public const string Delete = "dbo.usp_Users_Delete";
    }

    public static class MembershipPlans
    {
        public const string Create = "dbo.usp_MembershipPlans_Create";
        public const string GetById = "dbo.usp_MembershipPlans_GetById";
        public const string GetAll = "dbo.usp_MembershipPlans_GetAll";
        public const string Update = "dbo.usp_MembershipPlans_Update";
        public const string Delete = "dbo.usp_MembershipPlans_Delete";
        public const string Search = "dbo.usp_MembershipPlans_Search";
    }

    public static class Memberships
    {
        public const string Create = "dbo.usp_Memberships_Create";
        public const string GetById = "dbo.usp_Memberships_GetById";
        public const string GetByUser = "dbo.usp_Memberships_GetByUser";
        public const string GetAll = "dbo.usp_Memberships_GetAll";
        public const string Update = "dbo.usp_Memberships_Update";
        public const string Cancel = "dbo.usp_Memberships_Cancel";
        public const string Search = "dbo.usp_Memberships_Search";
    }
}