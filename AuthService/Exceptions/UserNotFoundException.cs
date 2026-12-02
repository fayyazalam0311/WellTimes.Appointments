namespace AuthService.Exceptions
{
    public class UserNotFoundException : AppException
    {
        public UserNotFoundException()
            : base("The requested user was not found.", StatusCodes.Status404NotFound)
        {
        }
    }
}
