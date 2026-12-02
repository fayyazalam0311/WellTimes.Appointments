USE WellTimes_AppointmentDb;
GO

SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

-- ============================== Slots (CRUD) ==============================
-- Result codes returned by write procedures (mirror C# enum SlotWriteResult):
-- 0 = Succeeded, 1 = NotFound, 2 = Overlap, 3 = Booked, 4 = HasHistory

-- CREATE
CREATE OR ALTER PROCEDURE dbo.usp_Slots_Create
    @Id           uniqueidentifier,
    @DoctorId     uniqueidentifier,
    @DoctorName   nvarchar(100),
    @StartTimeUtc datetime2,
    @EndTimeUtc   datetime2,
    @CreatedAtUtc datetime2
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRANSACTION;

    IF EXISTS (SELECT 1
               FROM dbo.Slots WITH (UPDLOCK, HOLDLOCK)
               WHERE DoctorId = @DoctorId
                 AND StartTimeUtc < @EndTimeUtc
                 AND EndTimeUtc > @StartTimeUtc)
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 2 AS Result;
        RETURN;
    END;

    INSERT INTO dbo.Slots (Id, DoctorId, DoctorName, StartTimeUtc, EndTimeUtc, IsBooked, CreatedAtUtc)
    VALUES (@Id, @DoctorId, @DoctorName, @StartTimeUtc, @EndTimeUtc, 0, @CreatedAtUtc);

    COMMIT TRANSACTION;
    SELECT 0 AS Result;
END;
GO

-- READ
CREATE OR ALTER PROCEDURE dbo.usp_Slots_GetById
    @Id uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Id, DoctorId, DoctorName, StartTimeUtc, EndTimeUtc, IsBooked, CreatedAtUtc
    FROM dbo.Slots
    WHERE Id = @Id;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Slots_GetAvailable
    @FromUtc datetime2
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Id, DoctorId, DoctorName, StartTimeUtc, EndTimeUtc, IsBooked, CreatedAtUtc
    FROM dbo.Slots
    WHERE IsBooked = 0
      AND StartTimeUtc > @FromUtc
    ORDER BY StartTimeUtc;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Slots_GetByDoctor
    @DoctorId uniqueidentifier,
    @FromUtc  datetime2
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Id, DoctorId, DoctorName, StartTimeUtc, EndTimeUtc, IsBooked, CreatedAtUtc
    FROM dbo.Slots
    WHERE DoctorId = @DoctorId
      AND StartTimeUtc > @FromUtc
    ORDER BY StartTimeUtc;
END;
GO

-- UPDATE
CREATE OR ALTER PROCEDURE dbo.usp_Slots_UpdateTimes
    @SlotId       uniqueidentifier,
    @DoctorId     uniqueidentifier,
    @StartTimeUtc datetime2,
    @EndTimeUtc   datetime2
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRANSACTION;

    IF NOT EXISTS (SELECT 1
                   FROM dbo.Slots WITH (UPDLOCK, HOLDLOCK)
                   WHERE Id = @SlotId AND DoctorId = @DoctorId)
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 1 AS Result;
        RETURN;
    END;

    IF EXISTS (SELECT 1
               FROM dbo.Slots WITH (UPDLOCK, HOLDLOCK)
               WHERE DoctorId = @DoctorId
                 AND Id <> @SlotId
                 AND StartTimeUtc < @EndTimeUtc
                 AND EndTimeUtc > @StartTimeUtc)
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 2 AS Result;
        RETURN;
    END;

    UPDATE dbo.Slots
    SET StartTimeUtc = @StartTimeUtc,
        EndTimeUtc = @EndTimeUtc
    WHERE Id = @SlotId;

    COMMIT TRANSACTION;
    SELECT 0 AS Result;
END;
GO

-- DELETE
CREATE OR ALTER PROCEDURE dbo.usp_Slots_Delete
    @SlotId   uniqueidentifier,
    @DoctorId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @IsBooked bit;

    BEGIN TRANSACTION;

    SELECT @IsBooked = IsBooked
    FROM dbo.Slots WITH (UPDLOCK, HOLDLOCK)
    WHERE Id = @SlotId AND DoctorId = @DoctorId;

    IF @@ROWCOUNT = 0
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 1 AS Result;
        RETURN;
    END;

    IF @IsBooked = 1
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 3 AS Result;
        RETURN;
    END;

    IF EXISTS (SELECT 1 FROM dbo.Appointments WHERE SlotId = @SlotId)
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 4 AS Result;
        RETURN;
    END;

    DELETE FROM dbo.Slots WHERE Id = @SlotId;

    COMMIT TRANSACTION;
    SELECT 0 AS Result;
END;
GO

-- ========================== Appointments (CRUD) ===========================
-- Cancel result codes (mirror C# enum AppointmentCancelResult):
-- 0 = Succeeded, 1 = NotFound, 2 = AlreadyCancelled, 3 = AlreadyStarted

-- CREATE (Book)
CREATE OR ALTER PROCEDURE dbo.usp_Appointments_Book
    @Id           uniqueidentifier,
    @SlotId       uniqueidentifier,
    @PatientId    uniqueidentifier,
    @PatientName  nvarchar(100),
    @CreatedAtUtc datetime2
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRANSACTION;

    UPDATE dbo.Slots
    SET IsBooked = 1
    WHERE Id = @SlotId AND IsBooked = 0;

    IF @@ROWCOUNT = 0
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT CAST(0 AS bit) AS Booked;
        RETURN;
    END;

    INSERT INTO dbo.Appointments (Id, SlotId, PatientId, PatientName, Status, CreatedAtUtc)
    VALUES (@Id, @SlotId, @PatientId, @PatientName, N'Booked', @CreatedAtUtc);

    COMMIT TRANSACTION;
    SELECT CAST(1 AS bit) AS Booked;
END;
GO

-- READ
CREATE OR ALTER PROCEDURE dbo.usp_Appointments_GetById
    @Id uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;

    SELECT a.Id, a.SlotId, a.PatientId, a.PatientName,
           s.DoctorId, s.DoctorName, s.StartTimeUtc, s.EndTimeUtc,
           a.Status, a.CreatedAtUtc, a.CancelledAtUtc
    FROM dbo.Appointments AS a
    INNER JOIN dbo.Slots AS s ON s.Id = a.SlotId
    WHERE a.Id = @Id;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Appointments_GetByPatient
    @PatientId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;

    SELECT a.Id, a.SlotId, a.PatientId, a.PatientName,
           s.DoctorId, s.DoctorName, s.StartTimeUtc, s.EndTimeUtc,
           a.Status, a.CreatedAtUtc, a.CancelledAtUtc
    FROM dbo.Appointments AS a
    INNER JOIN dbo.Slots AS s ON s.Id = a.SlotId
    WHERE a.PatientId = @PatientId
    ORDER BY s.StartTimeUtc;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Appointments_GetByDoctor
    @DoctorId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;

    SELECT a.Id, a.SlotId, a.PatientId, a.PatientName,
           s.DoctorId, s.DoctorName, s.StartTimeUtc, s.EndTimeUtc,
           a.Status, a.CreatedAtUtc, a.CancelledAtUtc
    FROM dbo.Appointments AS a
    INNER JOIN dbo.Slots AS s ON s.Id = a.SlotId
    WHERE s.DoctorId = @DoctorId
    ORDER BY s.StartTimeUtc;
END;
GO

CREATE OR ALTER PROCEDURE dbo.usp_Appointments_GetAll
AS
BEGIN
    SET NOCOUNT ON;

    SELECT a.Id, a.SlotId, a.PatientId, a.PatientName,
           s.DoctorId, s.DoctorName, s.StartTimeUtc, s.EndTimeUtc,
           a.Status, a.CreatedAtUtc, a.CancelledAtUtc
    FROM dbo.Appointments AS a
    INNER JOIN dbo.Slots AS s ON s.Id = a.SlotId
    ORDER BY s.StartTimeUtc;
END;
GO

-- UPDATE / soft-delete (Cancel)
CREATE OR ALTER PROCEDURE dbo.usp_Appointments_Cancel
    @AppointmentId uniqueidentifier,
    @PatientId     uniqueidentifier,
    @NowUtc        datetime2
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @Status       nvarchar(20),
            @SlotId       uniqueidentifier,
            @StartTimeUtc datetime2;

    BEGIN TRANSACTION;

    SELECT @Status = a.Status,
           @SlotId = a.SlotId,
           @StartTimeUtc = s.StartTimeUtc
    FROM dbo.Appointments AS a WITH (UPDLOCK)
    INNER JOIN dbo.Slots AS s ON s.Id = a.SlotId
    WHERE a.Id = @AppointmentId AND a.PatientId = @PatientId;

    IF @@ROWCOUNT = 0
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 1 AS Result;
        RETURN;
    END;

    IF @Status = N'Cancelled'
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 2 AS Result;
        RETURN;
    END;

    IF @StartTimeUtc <= @NowUtc
    BEGIN
        ROLLBACK TRANSACTION;
        SELECT 3 AS Result;
        RETURN;
    END;

    UPDATE dbo.Appointments
    SET Status = N'Cancelled',
        CancelledAtUtc = @NowUtc
    WHERE Id = @AppointmentId;

    UPDATE dbo.Slots
    SET IsBooked = 0
    WHERE Id = @SlotId;

    COMMIT TRANSACTION;
    SELECT 0 AS Result;
END;
GO
