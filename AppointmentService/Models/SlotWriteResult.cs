namespace AppointmentService.Models
{
    public enum SlotWriteResult
    {
        Succeeded = 0,
        NotFound = 1,
        Overlap = 2,
        Booked = 3,
        HasHistory = 4
    }
}
