USE WellTimes_AuthDb;
GO

-- ============================== Users (CRUD) ==============================

-- CREATE
CREATE OR ALTER PROCEDURE dbo.usp_Users_Create
    @Id           uniqueidentifier,
    @FullName     nvarchar(100),
    @Email        nvarchar(256),
    @PasswordHash nvarchar(max),
    @Role         nvarchar(20),
    @CreatedAtUtc datetime2
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO dbo.Users (Id, FullName, Email, PasswordHash, Role, CreatedAtUtc)
    VALUES (@Id, @FullName, @Email, @PasswordHash, @Role, @CreatedAtUtc);
END;
GO

-- READ
CREATE OR ALTER PROCEDURE dbo.usp_Users_GetByEmail
    @Email nvarchar(256)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Id, FullName, Email, PasswordHash, Role, CreatedAtUtc
    FROM dbo.Users
    WHERE Email = @Email;
END;
GO
