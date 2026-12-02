USE WellTimes_AuthDb;
GO

SET QUOTED_IDENTIFIER ON;
GO
SET ANSI_NULLS ON;
GO

-- A function that returns memberships with their user and plan, and the *effective* status.
-- A membership that is stored as Active but whose end date has passed is reported as Expired.
CREATE OR ALTER FUNCTION dbo.fn_MembershipDetails (@NowUtc datetime2)
RETURNS TABLE
AS
RETURN
(
    SELECT m.Id,
           m.UserId,
           u.FullName AS UserFullName,
           u.Email    AS UserEmail,
           m.PlanId,
           p.Name     AS PlanName,
           p.Price    AS PlanPrice,
           p.MaxActiveBookings,
           m.StartDateUtc,
           m.EndDateUtc,
           CASE WHEN m.Status = N'Active' AND m.EndDateUtc <= @NowUtc THEN N'Expired' ELSE m.Status END AS Status,
           m.CreatedAtUtc,
           m.UpdatedAtUtc,
           m.CancelledAtUtc
    FROM dbo.Memberships AS m
    INNER JOIN dbo.Users AS u ON u.Id = m.UserId
    INNER JOIN dbo.MembershipPlans AS p ON p.Id = m.PlanId
);
GO

-- ============================ Plans ============================
-- Result codes: 0 = Succeeded, 1 = NotFound, 2 = DuplicateName

CREATE OR ALTER PROCEDURE dbo.usp_MembershipPlans_Create
    @Id                uniqueidentifier,
    @Name              nvarchar(100),
    @Description       nvarchar(500),
    @Price             decimal(10, 2),
    @DurationDays      int,
    @MaxActiveBookings int,
    @CreatedAtUtc      datetime2
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRANSACTION;

    IF EXISTS (SELECT 1 FROM dbo.MembershipPlans WITH (UPDLOCK, HOLDLOCK) WHERE Name = @Name)
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 2 AS Result;
        RETURN;
    END;

    INSERT INTO dbo.MembershipPlans (Id, Name, Description, Price, DurationDays, MaxActiveBookings, IsActive, CreatedAtUtc)
    VALUES (@Id, @Name, @Description, @Price, @DurationDays, @MaxActiveBookings, 1, @CreatedAtUtc);

    COMMIT TRANSACTION;
    SELECT 0 AS Result;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_MembershipPlans_GetById
    @Id uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Id, Name, Description, Price, DurationDays, MaxActiveBookings, IsActive, CreatedAtUtc, UpdatedAtUtc
    FROM dbo.MembershipPlans
    WHERE Id = @Id;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_MembershipPlans_GetAll
    @ActiveOnly bit
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Id, Name, Description, Price, DurationDays, MaxActiveBookings, IsActive, CreatedAtUtc, UpdatedAtUtc
    FROM dbo.MembershipPlans
    WHERE @ActiveOnly = 0 OR IsActive = 1
    ORDER BY Price, Name;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_MembershipPlans_Update
    @Id                uniqueidentifier,
    @Name              nvarchar(100),
    @Description       nvarchar(500),
    @Price             decimal(10, 2),
    @DurationDays      int,
    @MaxActiveBookings int,
    @IsActive          bit,
    @UpdatedAtUtc      datetime2
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRANSACTION;

    IF NOT EXISTS (SELECT 1 FROM dbo.MembershipPlans WITH (UPDLOCK, HOLDLOCK) WHERE Id = @Id)
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 1 AS Result;
        RETURN;
    END;

    IF EXISTS (SELECT 1 FROM dbo.MembershipPlans WITH (UPDLOCK, HOLDLOCK) WHERE Name = @Name AND Id <> @Id)
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 2 AS Result;
        RETURN;
    END;

    UPDATE dbo.MembershipPlans
    SET Name = @Name,
        Description = @Description,
        Price = @Price,
        DurationDays = @DurationDays,
        MaxActiveBookings = @MaxActiveBookings,
        IsActive = @IsActive,
        UpdatedAtUtc = @UpdatedAtUtc
    WHERE Id = @Id;

    COMMIT TRANSACTION;
    SELECT 0 AS Result;
END;
GO

-- "Delete" is a soft delete: the plan is deactivated, so existing memberships keep working.
CREATE OR ALTER PROCEDURE dbo.usp_MembershipPlans_Delete
    @Id           uniqueidentifier,
    @UpdatedAtUtc datetime2
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.MembershipPlans
    SET IsActive = 0,
        UpdatedAtUtc = @UpdatedAtUtc
    WHERE Id = @Id;

    IF @@ROWCOUNT = 0
        SELECT 1 AS Result;
    ELSE
        SELECT 0 AS Result;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_MembershipPlans_Search
    @Term     nvarchar(100) = NULL,
    @IsActive bit           = NULL,
    @Page     int,
    @PageSize int
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Pattern nvarchar(104) = CASE WHEN @Term IS NULL THEN NULL ELSE N'%' + @Term + N'%' END;

    SELECT COUNT(*) AS TotalCount
    FROM dbo.MembershipPlans
    WHERE (@Pattern IS NULL OR Name LIKE @Pattern OR Description LIKE @Pattern)
      AND (@IsActive IS NULL OR IsActive = @IsActive);

    SELECT Id, Name, Description, Price, DurationDays, MaxActiveBookings, IsActive, CreatedAtUtc, UpdatedAtUtc
    FROM dbo.MembershipPlans
    WHERE (@Pattern IS NULL OR Name LIKE @Pattern OR Description LIKE @Pattern)
      AND (@IsActive IS NULL OR IsActive = @IsActive)
    ORDER BY Name
    OFFSET (@Page - 1) * @PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;
END;
GO

-- ========================== Memberships ==========================
-- Result codes: 0 = Succeeded, 1 = NotFound, 2 = PlanUnavailable, 3 = AlreadyActive,
--               4 = AlreadyCancelled, 5 = Expired, 6 = InvalidDates

CREATE OR ALTER PROCEDURE dbo.usp_Memberships_Create
    @Id     uniqueidentifier,
    @UserId uniqueidentifier,
    @PlanId uniqueidentifier,
    @NowUtc datetime2
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @DurationDays int;

    BEGIN TRANSACTION;

    UPDATE dbo.Memberships
    SET Status = N'Expired', UpdatedAtUtc = @NowUtc
    WHERE UserId = @UserId AND Status = N'Active' AND EndDateUtc <= @NowUtc;

    SELECT @DurationDays = DurationDays
    FROM dbo.MembershipPlans
    WHERE Id = @PlanId AND IsActive = 1;

    IF @DurationDays IS NULL
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 2 AS Result;
        RETURN;
    END;

    IF EXISTS (SELECT 1 FROM dbo.Memberships WITH (UPDLOCK, HOLDLOCK) WHERE UserId = @UserId AND Status = N'Active')
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 3 AS Result;
        RETURN;
    END;

    INSERT INTO dbo.Memberships (Id, UserId, PlanId, StartDateUtc, EndDateUtc, Status, CreatedAtUtc)
    VALUES (@Id, @UserId, @PlanId, @NowUtc, DATEADD(DAY, @DurationDays, @NowUtc), N'Active', @NowUtc);

    COMMIT TRANSACTION;
    SELECT 0 AS Result;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Memberships_GetById
    @Id     uniqueidentifier,
    @NowUtc datetime2
AS
BEGIN
    SET NOCOUNT ON;

    SELECT * FROM dbo.fn_MembershipDetails(@NowUtc) WHERE Id = @Id;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Memberships_GetByUser
    @UserId uniqueidentifier,
    @NowUtc datetime2
AS
BEGIN
    SET NOCOUNT ON;

    SELECT * FROM dbo.fn_MembershipDetails(@NowUtc)
    WHERE UserId = @UserId
    ORDER BY StartDateUtc DESC;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Memberships_GetAll
    @Page     int,
    @PageSize int,
    @NowUtc   datetime2
AS
BEGIN
    SET NOCOUNT ON;

    SELECT COUNT(*) AS TotalCount FROM dbo.Memberships;

    SELECT * FROM dbo.fn_MembershipDetails(@NowUtc)
    ORDER BY StartDateUtc DESC
    OFFSET (@Page - 1) * @PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Memberships_Update
    @Id         uniqueidentifier,
    @PlanId     uniqueidentifier,
    @EndDateUtc datetime2,
    @NowUtc     datetime2
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @Status        nvarchar(20),
            @StartDateUtc  datetime2,
            @CurrentPlanId uniqueidentifier;

    BEGIN TRANSACTION;

    SELECT @Status = Status, @StartDateUtc = StartDateUtc, @CurrentPlanId = PlanId
    FROM dbo.Memberships WITH (UPDLOCK, HOLDLOCK)
    WHERE Id = @Id;

    IF @@ROWCOUNT = 0
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 1 AS Result;
        RETURN;
    END;

    IF @Status = N'Cancelled'
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 4 AS Result;
        RETURN;
    END;

    IF @PlanId <> @CurrentPlanId
       AND NOT EXISTS (SELECT 1 FROM dbo.MembershipPlans WHERE Id = @PlanId AND IsActive = 1)
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 2 AS Result;
        RETURN;
    END;

    IF @EndDateUtc <= @StartDateUtc
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 6 AS Result;
        RETURN;
    END;

    UPDATE dbo.Memberships
    SET PlanId = @PlanId,
        EndDateUtc = @EndDateUtc,
        Status = CASE WHEN @EndDateUtc > @NowUtc THEN N'Active' ELSE N'Expired' END,
        UpdatedAtUtc = @NowUtc
    WHERE Id = @Id;

    COMMIT TRANSACTION;
    SELECT 0 AS Result;
END;
GO

-- "Delete" is a cancellation. @UserId is NULL when an Admin cancels, or the owner's id for a patient.
CREATE OR ALTER PROCEDURE dbo.usp_Memberships_Cancel
    @Id     uniqueidentifier,
    @UserId uniqueidentifier = NULL,
    @NowUtc datetime2
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @Status     nvarchar(20),
            @EndDateUtc datetime2;

    BEGIN TRANSACTION;

    SELECT @Status = Status, @EndDateUtc = EndDateUtc
    FROM dbo.Memberships WITH (UPDLOCK, HOLDLOCK)
    WHERE Id = @Id AND (@UserId IS NULL OR UserId = @UserId);

    IF @@ROWCOUNT = 0
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 1 AS Result;
        RETURN;
    END;

    IF @Status = N'Cancelled'
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 4 AS Result;
        RETURN;
    END;

    IF @Status = N'Expired' OR @EndDateUtc <= @NowUtc
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 5 AS Result;
        RETURN;
    END;

    UPDATE dbo.Memberships
    SET Status = N'Cancelled',
        CancelledAtUtc = @NowUtc,
        UpdatedAtUtc = @NowUtc
    WHERE Id = @Id;

    COMMIT TRANSACTION;
    SELECT 0 AS Result;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Memberships_Search
    @Term     nvarchar(100)    = NULL,
    @Status   nvarchar(20)     = NULL,
    @PlanId   uniqueidentifier = NULL,
    @Page     int,
    @PageSize int,
    @NowUtc   datetime2
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Pattern nvarchar(104) = CASE WHEN @Term IS NULL THEN NULL ELSE N'%' + @Term + N'%' END;

    SELECT COUNT(*) AS TotalCount
    FROM dbo.fn_MembershipDetails(@NowUtc)
    WHERE (@Pattern IS NULL OR UserFullName LIKE @Pattern OR UserEmail LIKE @Pattern OR PlanName LIKE @Pattern)
      AND (@Status IS NULL OR Status = @Status)
      AND (@PlanId IS NULL OR PlanId = @PlanId);

    SELECT *
    FROM dbo.fn_MembershipDetails(@NowUtc)
    WHERE (@Pattern IS NULL OR UserFullName LIKE @Pattern OR UserEmail LIKE @Pattern OR PlanName LIKE @Pattern)
      AND (@Status IS NULL OR Status = @Status)
      AND (@PlanId IS NULL OR PlanId = @PlanId)
    ORDER BY StartDateUtc DESC
    OFFSET (@Page - 1) * @PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;
END;
GO