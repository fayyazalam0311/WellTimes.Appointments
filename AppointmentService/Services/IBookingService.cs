using AppointmentService.DTOs;

namespace AppointmentService.Services
{
    public interface IBookingService
    {
        // CREATE
        Task<AppointmentResponse> BookAsync(
            Guid patientId,
            string patientName,
            BookAppointmentRequest request,
            CancellationToken cancellationToken = default);

        // READ
        Task<List<AppointmentResponse>> GetForPatientAsync(
            Guid patientId,
            CancellationToken cancellationToken = default);

        Task<List<AppointmentResponse>> GetForDoctorAsync(
            Guid doctorId,
            CancellationToken cancellationToken = default);

        // UPDATE (cancel)
        Task<AppointmentResponse> CancelAsync(
            Guid patientId,
            Guid appointmentId,
            CancellationToken cancellationToken = default);
    }
}
