namespace AuthService.Exceptions
{
    public class MembershipNotFoundException : AppException
    {
        public MembershipNotFoundException()
            : base("The requested membership was not found.", StatusCodes.Status404NotFound)
        {
        }
    }
}
