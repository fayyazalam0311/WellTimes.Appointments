namespace AuthService.Exceptions
{
    public class MembershipPlanNotFoundException : AppException
    {
        public MembershipPlanNotFoundException()
            : base("The requested membership plan was not found.", StatusCodes.Status404NotFound)
        {
        }
    }
}
