namespace AppointmentService.Data
{
    public static class StoredProcedures
    {
        public static class Slots
        {
            // CREATE
            public const string Create = "dbo.usp_Slots_Create";

            // READ
            public const string GetById = "dbo.usp_Slots_GetById";
            public const string GetAvailable = "dbo.usp_Slots_GetAvailable";
            public const string GetByDoctor = "dbo.usp_Slots_GetByDoctor";

            // UPDATE
            public const string UpdateTimes = "dbo.usp_Slots_UpdateTimes";

            // DELETE
            public const string Delete = "dbo.usp_Slots_Delete";
        }

        public static class Appointments
        {
            // CREATE
            public const string Book = "dbo.usp_Appointments_Book";

            // READ
            public const string GetById = "dbo.usp_Appointments_GetById";
            public const string GetAll = "dbo.usp_Appointments_GetAll";
            public const string GetByPatient = "dbo.usp_Appointments_GetByPatient";
            public const string GetByDoctor = "dbo.usp_Appointments_GetByDoctor";

            // UPDATE / soft-delete (cancel)
            public const string Cancel = "dbo.usp_Appointments_Cancel";
        }
    }
}
