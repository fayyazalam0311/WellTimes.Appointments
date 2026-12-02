namespace AuthService.Exceptions
{
    public class UserInUseException : AppException
    {
        public UserInUseException()
            : base("This user cannot be deleted because related records still exist.", StatusCodes.Status409Conflict)
        {
        }
    }
}
