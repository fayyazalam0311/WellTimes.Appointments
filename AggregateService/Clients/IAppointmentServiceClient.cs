using AggregateService.Models;

namespace AggregateService.Clients
{
    public interface IAppointmentServiceClient
    {
        Task<IReadOnlyList<UpstreamAppointment>> GetPatientAppointmentsAsync(CancellationToken cancellationToken = default);
        Task<IReadOnlyList<UpstreamAppointment>> GetDoctorAppointmentsAsync(CancellationToken cancellationToken = default);
    }
}
