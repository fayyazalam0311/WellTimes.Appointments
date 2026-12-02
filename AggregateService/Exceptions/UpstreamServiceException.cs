namespace AggregateService.Exceptions
{
    public class UpstreamServiceException : AppException
    {
        public string ServiceName { get; }

        private UpstreamServiceException(
            string serviceName, 
            int statusCode, 
            string message, 
            Exception? innerException = null)
            : base(message, statusCode, innerException)
        {
            ServiceName = serviceName;
        }

        public static UpstreamServiceException Unavailable(
            string serviceName, 
            Exception? innerException = null) =>
            new(serviceName, StatusCodes.Status503ServiceUnavailable,
                "A required service is temporarily unavailable. Please try again in a moment.", innerException);

        public static UpstreamServiceException Failed(
            string serviceName, 
            Exception? innerException = null) =>
            new(serviceName, StatusCodes.Status502BadGateway,
                "A required service returned an unexpected response. Please try again later.", innerException);

        public static UpstreamServiceException Rejected(
            string serviceName, 
            int statusCode, 
            string message) =>
            new(serviceName, statusCode, message);
    }
}
