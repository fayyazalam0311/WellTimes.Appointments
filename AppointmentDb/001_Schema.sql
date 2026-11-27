USE WellTimes_AppointmentDb;
GO

IF OBJECT_ID(N'dbo.Slots', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Slots
    (
        Id           uniqueidentifier NOT NULL CONSTRAINT PK_Slots PRIMARY KEY,
        DoctorId     uniqueidentifier NOT NULL,
        DoctorName   nvarchar(100)    NOT NULL,
        StartTimeUtc datetime2        NOT NULL,
        EndTimeUtc   datetime2        NOT NULL,
        IsBooked     bit              NOT NULL,
        CreatedAtUtc datetime2        NOT NULL
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Slots_DoctorId_StartTimeUtc' AND object_id = OBJECT_ID(N'dbo.Slots'))
BEGIN
    CREATE INDEX IX_Slots_DoctorId_StartTimeUtc ON dbo.Slots (DoctorId, StartTimeUtc);
END;
GO

IF OBJECT_ID(N'dbo.Appointments', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Appointments
    (
        Id             uniqueidentifier NOT NULL CONSTRAINT PK_Appointments PRIMARY KEY,
        SlotId         uniqueidentifier NOT NULL,
        PatientId      uniqueidentifier NOT NULL,
        PatientName    nvarchar(100)    NOT NULL CONSTRAINT DF_Appointments_PatientName DEFAULT (N''),
        Status         nvarchar(20)     NOT NULL,
        CreatedAtUtc   datetime2        NOT NULL,
        CancelledAtUtc datetime2        NULL,
        CONSTRAINT FK_Appointments_Slots_SlotId FOREIGN KEY (SlotId) REFERENCES dbo.Slots (Id)
    );
END;
GO

IF COL_LENGTH(N'dbo.Appointments', N'PatientName') IS NULL
BEGIN
    ALTER TABLE dbo.Appointments
        ADD PatientName nvarchar(100) NOT NULL CONSTRAINT DF_Appointments_PatientName DEFAULT (N'');
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Appointments_PatientId' AND object_id = OBJECT_ID(N'dbo.Appointments'))
BEGIN
    CREATE INDEX IX_Appointments_PatientId ON dbo.Appointments (PatientId);
END;
GO

IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Appointments_SlotId' AND object_id = OBJECT_ID(N'dbo.Appointments') AND has_filter = 0)
BEGIN
    DROP INDEX IX_Appointments_SlotId ON dbo.Appointments;
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Appointments_SlotId' AND object_id = OBJECT_ID(N'dbo.Appointments'))
BEGIN
    CREATE UNIQUE INDEX IX_Appointments_SlotId ON dbo.Appointments (SlotId) WHERE Status = N'Booked';
END;
GO