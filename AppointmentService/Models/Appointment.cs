namespace AppointmentService.Models
{
    public class Appointment
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid SlotId { get; set; }
        public Guid PatientId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public AppointmentStatus Status { get; set; } = AppointmentStatus.Booked;
        public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
        public DateTime? CancelledAtUtc { get; set; }

    }
}
