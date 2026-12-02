using AggregateService.DTOs;
using AggregateService.Models;
using AggregateService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AggregateService.Controllers
{
    [ApiController]
    [Route("api/aggregate/appointments")]
    [Authorize(Roles = Roles.Patient + "," + Roles.Doctor)]
    public class AggregateAppointmentsController : ControllerBase
    {
        private readonly IAppointmentAggregationService _aggregationService;

        public AggregateAppointmentsController(IAppointmentAggregationService aggregationService)
        {
            _aggregationService = aggregationService;
        }

        [HttpGet]
        [ProducesResponseType(typeof(AppointmentOverviewListResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAppointments(CancellationToken cancellationToken)
        {
            var viewer = User.IsInRole(Roles.Doctor) ? AppointmentViewer.Doctor : AppointmentViewer.Patient;

            var result = await _aggregationService.GetAppointmentsAsync(viewer, cancellationToken);
            
            return Ok(result);
        }
    }
}
