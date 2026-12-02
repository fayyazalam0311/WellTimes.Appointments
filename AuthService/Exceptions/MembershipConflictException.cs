namespace AuthService.Exceptions
{
    public class MembershipConflictException : AppException
    {
        public MembershipConflictException(string message)
            : base(message, StatusCodes.Status409Conflict)
        {
        }
    }
}
