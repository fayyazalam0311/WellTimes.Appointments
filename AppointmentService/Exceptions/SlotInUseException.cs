namespace AppointmentService.Exceptions
{
    public class SlotInUseException : AppException
    {
        public SlotInUseException(string message)
            : base(message, StatusCodes.Status409Conflict)
        {
        }
    }
}
