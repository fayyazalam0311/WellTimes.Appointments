namespace AuthService.Models
{
    public enum UserWriteResult
    {
        Succeeded = 0,
        NotFound = 1,
        DuplicateEmail = 2,
        InUse = 3,
    }
}
