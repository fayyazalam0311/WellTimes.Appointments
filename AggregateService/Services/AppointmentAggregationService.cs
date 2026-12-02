using AggregateService.Clients;
using AggregateService.DTOs;
using AggregateService.Exceptions;
using AggregateService.Models;

namespace AggregateService.Services
{
    public class AppointmentAggregationService : IAppointmentAggregationService
    {
        private readonly IAppointmentServiceClient _appointmentClient;
        private readonly IAuthServiceClient _authClient;
        private readonly ILogger<AppointmentAggregationService> _logger;

        public AppointmentAggregationService(
            IAppointmentServiceClient appointmentClient,
            IAuthServiceClient authClient,
            ILogger<AppointmentAggregationService> logger)
        {
            _appointmentClient = appointmentClient;
            _authClient = authClient;
            _logger = logger;
        }

        public async Task<AppointmentOverviewListResponse> GetAppointmentsAsync(
            AppointmentViewer viewer, 
            CancellationToken cancellationToken = default)
        {
            var appointments = viewer == AppointmentViewer.Doctor
                ? await _appointmentClient.GetDoctorAppointmentsAsync(cancellationToken)
                : await _appointmentClient.GetPatientAppointmentsAsync(cancellationToken);

            var response = new AppointmentOverviewListResponse();
            
            var directory = new Dictionary<Guid, UpstreamUserSummary>();

            var userIds = appointments
                .SelectMany(appointment => new[] { appointment.PatientId, appointment.DoctorId })
                .Distinct()
                .ToList();

            if (userIds.Count > 0)
            {
                try
                {
                    var summaries = await _authClient.GetUserSummariesAsync(userIds, cancellationToken);
                    
                    directory = summaries.ToDictionary(summary => summary.Id);
                }
                catch (UpstreamServiceException exception)
                {
                    _logger.LogWarning(exception, "Contact details could not be loaded from {Service}.", exception.ServiceName);
                    response.Warnings.Add("Contact details are temporarily unavailable.");
                }
            }

            string? EmailOf(Guid userId) => directory.TryGetValue(userId, out var user) ? user.Email : null;

            response.Items = appointments
                .Select(appointment => new AppointmentOverviewResponse
                {
                    Id = appointment.Id,
                    SlotId = appointment.SlotId,
                    PatientId = appointment.PatientId,
                    PatientName = appointment.PatientName,
                    PatientEmail = EmailOf(appointment.PatientId),
                    DoctorId = appointment.DoctorId,
                    DoctorName = appointment.DoctorName,
                    DoctorEmail = EmailOf(appointment.DoctorId),
                    StartTimeUtc = appointment.StartTimeUtc,
                    EndTimeUtc = appointment.EndTimeUtc,
                    Status = appointment.Status,
                    CreatedAtUtc = appointment.CreatedAtUtc,
                    CancelledAtUtc = appointment.CancelledAtUtc
                })
                .ToList();

            return response;
        }
    }
}
