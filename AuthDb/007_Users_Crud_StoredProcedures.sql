USE WellTimes_AuthDb;
GO

SET QUOTED_IDENTIFIER ON;
GO
SET ANSI_NULLS ON;
GO

-- ============================== Users (full CRUD) ==============================
-- Result codes for Update/Delete: 0 = Succeeded, 1 = NotFound, 2 = DuplicateEmail, 3 = InUse

CREATE OR ALTER PROCEDURE dbo.usp_Users_GetById
    @Id uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Id, FullName, Email, PasswordHash, Role, CreatedAtUtc
    FROM dbo.Users
    WHERE Id = @Id;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Users_GetAll
    @Role nvarchar(20) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Id, FullName, Email, PasswordHash, Role, CreatedAtUtc
    FROM dbo.Users
    WHERE @Role IS NULL OR Role = @Role
    ORDER BY FullName;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Users_Update
    @Id           uniqueidentifier,
    @FullName     nvarchar(100),
    @Email        nvarchar(256),
    @PasswordHash nvarchar(max) = NULL,
    @Role         nvarchar(20)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRANSACTION;

    IF NOT EXISTS (SELECT 1 FROM dbo.Users WITH (UPDLOCK) WHERE Id = @Id)
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 1 AS Result;
        RETURN;
    END;

    IF EXISTS (
        SELECT 1
        FROM dbo.Users WITH (UPDLOCK, HOLDLOCK)
        WHERE Email = @Email AND Id <> @Id)
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 2 AS Result;
        RETURN;
    END;

    UPDATE dbo.Users
    SET FullName = @FullName,
        Email = @Email,
        Role = @Role,
        PasswordHash = CASE WHEN @PasswordHash IS NULL THEN PasswordHash ELSE @PasswordHash END
    WHERE Id = @Id;

    COMMIT TRANSACTION;
    SELECT 0 AS Result;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Users_Delete
    @Id uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRANSACTION;

    IF NOT EXISTS (SELECT 1 FROM dbo.Users WITH (UPDLOCK) WHERE Id = @Id)
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 1 AS Result;
        RETURN;
    END;

    IF OBJECT_ID(N'dbo.Memberships', N'U') IS NOT NULL
       AND EXISTS (SELECT 1 FROM dbo.Memberships WHERE UserId = @Id)
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 3 AS Result;
        RETURN;
    END;

    DELETE FROM dbo.Users WHERE Id = @Id;

    COMMIT TRANSACTION;
    SELECT 0 AS Result;
END;
GO
