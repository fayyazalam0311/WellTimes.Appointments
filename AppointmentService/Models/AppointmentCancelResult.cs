namespace AppointmentService.Models
{
    public enum AppointmentCancelResult
    {
        Succeeded = 0,
        NotFound = 1,
        AlreadyCancelled = 2,
        AlreadyStarted = 3
    }
}
