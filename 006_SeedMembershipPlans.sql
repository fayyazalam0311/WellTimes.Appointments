USE WellTimes_AuthDb;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.MembershipPlans WHERE Name = N'Basic')
    INSERT INTO dbo.MembershipPlans (Id, Name, Description, Price, DurationDays, MaxActiveBookings, IsActive, CreatedAtUtc)
    VALUES (NEWID(), N'Basic', N'For occasional visits.', 500, 30, 1, 1, SYSUTCDATETIME());

IF NOT EXISTS (SELECT 1 FROM dbo.MembershipPlans WHERE Name = N'Standard')
    INSERT INTO dbo.MembershipPlans (Id, Name, Description, Price, DurationDays, MaxActiveBookings, IsActive, CreatedAtUtc)
    VALUES (NEWID(), N'Standard', N'For regular check-ups.', 1500, 30, 3, 1, SYSUTCDATETIME());

IF NOT EXISTS (SELECT 1 FROM dbo.MembershipPlans WHERE Name = N'Premium')
    INSERT INTO dbo.MembershipPlans (Id, Name, Description, Price, DurationDays, MaxActiveBookings, IsActive, CreatedAtUtc)
    VALUES (NEWID(), N'Premium', N'For families and frequent visits.', 4000, 90, 10, 1, SYSUTCDATETIME());
GO