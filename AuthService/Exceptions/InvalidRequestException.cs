namespace AuthService.Exceptions
{
    public class InvalidRequestException : AppException
    {
        public InvalidRequestException(string message)
            : base(message, StatusCodes.Status400BadRequest)
        {
        }
    }
}
