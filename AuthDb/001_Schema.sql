USE WellTimes_AuthDb;
GO

IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Users
    (
        Id           uniqueidentifier NOT NULL CONSTRAINT PK_Users PRIMARY KEY,
        FullName     nvarchar(100)    NOT NULL,
        Email        nvarchar(256)    NOT NULL,
        PasswordHash nvarchar(max)    NOT NULL,
        Role         nvarchar(20)     NOT NULL,
        CreatedAtUtc datetime2        NOT NULL
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Users_Email' AND object_id = OBJECT_ID(N'dbo.Users'))
BEGIN
    CREATE UNIQUE INDEX IX_Users_Email ON dbo.Users (Email);
END;
GO