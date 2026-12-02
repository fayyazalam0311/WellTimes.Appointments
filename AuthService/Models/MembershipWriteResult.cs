namespace AuthService.Models
{
    public enum MembershipWriteResult
    {
        Succeeded = 0,
        NotFound = 1,
        PlanUnavailable = 2,
        AlreadyActive = 3,
        AlreadyCancelled = 4,
        Expired = 5,
        InvalidDates = 6
    }
}
