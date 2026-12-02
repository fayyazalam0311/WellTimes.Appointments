using AppointmentService.Models;

namespace AppointmentService.Repositories
{
    public interface IAppointmentRepository
    {
        // CREATE
        Task<bool> TryBookAsync(
            Appointment appointment,
            CancellationToken cancellationToken = default);

        // READ
        Task<AppointmentDetail?> GetByIdAsync(
            Guid id,
            CancellationToken cancellationToken = default);

        Task<IReadOnlyList<AppointmentDetail>> GetByPatientAsync(
            Guid patientId,
            CancellationToken cancellationToken = default);

        Task<IReadOnlyList<AppointmentDetail>> GetByDoctorAsync(
            Guid doctorId,
            CancellationToken cancellationToken = default);

        Task<IReadOnlyList<AppointmentDetail>> GetAllAsync(
            CancellationToken cancellationToken = default);

        // UPDATE / soft-delete (cancel)
        Task<AppointmentCancelResult> CancelAsync(
            Guid appointmentId,
            Guid patientId,
            DateTime nowUtc,
            CancellationToken cancellationToken = default);
    }
}
