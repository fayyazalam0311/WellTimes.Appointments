USE WellTimes_AuthDb;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Users_GetSummariesByIds
    @Ids nvarchar(max)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT u.Id, u.FullName, u.Email, u.Role
    FROM dbo.Users AS u
    WHERE u.Id IN (SELECT TRY_CAST(LTRIM(RTRIM(value)) AS uniqueidentifier)
                   FROM STRING_SPLIT(@Ids, N','));
END;
GO