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
        Task<List<AppointmentResponse>> GetAllAsync(
            CancellationToken cancellationToken = default);

        Task<List<AppointmentResponse>> GetForPatientAsync(
            Guid patientId,
            CancellationToken cancellationToken = default);

        Task<List<AppointmentResponse>> GetForDoctorAsync(
            Guid doctorId,
            CancellationToken cancellationToken = default);

        Task<AppointmentResponse> GetByIdAsync(
            Guid appointmentId,
            Guid requesterId,
            bool isAdmin,
            bool isDoctor,
            CancellationToken cancellationToken = default);

        // UPDATE / DELETE (cancel)
        Task<AppointmentResponse> CancelAsync(
            Guid patientId,
            Guid appointmentId,
            CancellationToken cancellationToken = default);
    }
}
