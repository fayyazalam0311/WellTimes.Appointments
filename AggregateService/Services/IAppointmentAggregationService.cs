using AggregateService.DTOs;
using AggregateService.Models;

namespace AggregateService.Services
{
    public interface IAppointmentAggregationService
    {
        Task<AppointmentOverviewListResponse> GetAppointmentsAsync(
            AppointmentViewer viewer, 
            CancellationToken cancellationToken = default);
    }
}
