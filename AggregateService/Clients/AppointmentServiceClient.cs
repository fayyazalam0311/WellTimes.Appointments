using AggregateService.Models;

namespace AggregateService.Clients
{
    public sealed class AppointmentServiceClient : IAppointmentServiceClient
    {
        private const string ServiceName = "AppointmentService";

        private readonly HttpClient _httpClient;

        public AppointmentServiceClient(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        public async Task<IReadOnlyList<UpstreamAppointment>> GetPatientAppointmentsAsync(
            CancellationToken cancellationToken = default)
        {
            return await UpstreamHttp.GetAsync<List<UpstreamAppointment>>(
                _httpClient, ServiceName, "api/appointments/my", passThroughClientErrors: true, cancellationToken);
        }

        public async Task<IReadOnlyList<UpstreamAppointment>> GetDoctorAppointmentsAsync(
            CancellationToken cancellationToken = default)
        {
            return await UpstreamHttp.GetAsync<List<UpstreamAppointment>>(
                _httpClient, ServiceName, "api/appointments/doctor", passThroughClientErrors: true, cancellationToken);
        }
    }
}
