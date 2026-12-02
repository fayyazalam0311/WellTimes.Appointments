USE WellTimes_AuthDb;
GO

IF OBJECT_ID(N'dbo.MembershipPlans', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.MembershipPlans
    (
        Id                uniqueidentifier NOT NULL CONSTRAINT PK_MembershipPlans PRIMARY KEY,
        Name              nvarchar(100)    NOT NULL,
        Description       nvarchar(500)    NOT NULL CONSTRAINT DF_MembershipPlans_Description DEFAULT (N''),
        Price             decimal(10, 2)   NOT NULL CONSTRAINT CK_MembershipPlans_Price CHECK (Price >= 0),
        DurationDays      int              NOT NULL CONSTRAINT CK_MembershipPlans_DurationDays CHECK (DurationDays > 0),
        MaxActiveBookings int              NOT NULL CONSTRAINT CK_MembershipPlans_MaxActiveBookings CHECK (MaxActiveBookings > 0),
        IsActive          bit              NOT NULL CONSTRAINT DF_MembershipPlans_IsActive DEFAULT (1),
        CreatedAtUtc      datetime2        NOT NULL,
        UpdatedAtUtc      datetime2        NULL
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_MembershipPlans_Name' AND object_id = OBJECT_ID(N'dbo.MembershipPlans'))
BEGIN
    CREATE UNIQUE INDEX UX_MembershipPlans_Name ON dbo.MembershipPlans (Name);
END;
GO

IF OBJECT_ID(N'dbo.Memberships', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Memberships
    (
        Id             uniqueidentifier NOT NULL CONSTRAINT PK_Memberships PRIMARY KEY,
        UserId         uniqueidentifier NOT NULL,
        PlanId         uniqueidentifier NOT NULL,
        StartDateUtc   datetime2        NOT NULL,
        EndDateUtc     datetime2        NOT NULL,
        Status         nvarchar(20)     NOT NULL,
        CreatedAtUtc   datetime2        NOT NULL,
        UpdatedAtUtc   datetime2        NULL,
        CancelledAtUtc datetime2        NULL,
        CONSTRAINT FK_Memberships_Users FOREIGN KEY (UserId) REFERENCES dbo.Users (Id),
        CONSTRAINT FK_Memberships_MembershipPlans FOREIGN KEY (PlanId) REFERENCES dbo.MembershipPlans (Id),
        CONSTRAINT CK_Memberships_Dates CHECK (EndDateUtc > StartDateUtc),
        CONSTRAINT CK_Memberships_Status CHECK (Status IN (N'Active', N'Cancelled', N'Expired'))
    );
END;
GO

SET QUOTED_IDENTIFIER ON;
GO
SET ANSI_NULLS ON;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Memberships_OneActivePerUser' AND object_id = OBJECT_ID(N'dbo.Memberships'))
BEGIN
    CREATE UNIQUE INDEX UX_Memberships_OneActivePerUser ON dbo.Memberships (UserId) WHERE Status = N'Active';
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Memberships_UserId' AND object_id = OBJECT_ID(N'dbo.Memberships'))
BEGIN
    CREATE INDEX IX_Memberships_UserId ON dbo.Memberships (UserId);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Memberships_PlanId' AND object_id = OBJECT_ID(N'dbo.Memberships'))
BEGIN
    CREATE INDEX IX_Memberships_PlanId ON dbo.Memberships (PlanId);
END;
GO