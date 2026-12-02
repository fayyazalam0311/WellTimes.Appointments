namespace AuthService.Exceptions
{
    public class MembershipPlanNameExistsException : AppException
    {
        public MembershipPlanNameExistsException(string name)
            : base($"A membership plan named '{name}' already exists.", StatusCodes.Status409Conflict)
        {
        }
    }
}
