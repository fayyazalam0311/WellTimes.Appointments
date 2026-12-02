using AppointmentService.DTOs;
using AppointmentService.Models;
using AppointmentService.Security;
using AppointmentService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AppointmentService.Controllers
{
    [ApiController]
    [Route("api/appointments")]
    [Authorize]
    public class AppointmentsController : ControllerBase
    {
        private readonly IBookingService _bookingService;

        public AppointmentsController(IBookingService bookingService)
        {
            _bookingService = bookingService;
        }

        // CREATE
        [HttpPost]
        [Authorize(Roles = Roles.Patient)]
        [ProducesResponseType(typeof(AppointmentResponse), StatusCodes.Status201Created)]
        public async Task<IActionResult> Book(
            BookAppointmentRequest request,
            CancellationToken cancellationToken)
        {
            var appointment = await _bookingService.BookAsync(
                User.GetUserId(),
                User.GetUserName(),
                request,
                cancellationToken);

            return CreatedAtAction(nameof(GetById), new { id = appointment.Id }, appointment);
        }

        // READ (Get All — role-scoped)
        [HttpGet]
        [ProducesResponseType(typeof(List<AppointmentResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
        {
            if (User.IsInRole(Roles.Admin))
            {
                return Ok(await _bookingService.GetAllAsync(cancellationToken));
            }

            if (User.IsInRole(Roles.Doctor))
            {
                return Ok(await _bookingService.GetForDoctorAsync(User.GetUserId(), cancellationToken));
            }

            return Ok(await _bookingService.GetForPatientAsync(User.GetUserId(), cancellationToken));
        }

        [HttpGet("my")]
        [Authorize(Roles = Roles.Patient)]
        [ProducesResponseType(typeof(List<AppointmentResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetMine(CancellationToken cancellationToken)
        {
            var appointments = await _bookingService.GetForPatientAsync(
                User.GetUserId(),
                cancellationToken);

            return Ok(appointments);
        }

        [HttpGet("doctor")]
        [Authorize(Roles = Roles.Doctor)]
        [ProducesResponseType(typeof(List<AppointmentResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetForDoctor(CancellationToken cancellationToken)
        {
            var appointments = await _bookingService.GetForDoctorAsync(
                User.GetUserId(),
                cancellationToken);

            return Ok(appointments);
        }

        // READ (Get By ID)
        [HttpGet("{id:guid}")]
        [ProducesResponseType(typeof(AppointmentResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetById(
            Guid id,
            CancellationToken cancellationToken)
        {
            var appointment = await _bookingService.GetByIdAsync(
                id,
                User.GetUserId(),
                User.IsInRole(Roles.Admin),
                User.IsInRole(Roles.Doctor),
                cancellationToken);

            return Ok(appointment);
        }

        // UPDATE (cancel — status change)
        [HttpPut("{id:guid}")]
        [Authorize(Roles = Roles.Patient)]
        [ProducesResponseType(typeof(AppointmentResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> Update(
            Guid id,
            CancellationToken cancellationToken)
        {
            var appointment = await _bookingService.CancelAsync(
                User.GetUserId(),
                id,
                cancellationToken);

            return Ok(appointment);
        }

        // DELETE (soft cancel)
        [HttpDelete("{id:guid}")]
        [Authorize(Roles = Roles.Patient)]
        [ProducesResponseType(typeof(AppointmentResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> Delete(
            Guid id,
            CancellationToken cancellationToken)
        {
            var appointment = await _bookingService.CancelAsync(
                User.GetUserId(),
                id,
                cancellationToken);

            return Ok(appointment);
        }

        // Legacy cancel route (same as DELETE / UPDATE)
        [HttpPost("{id:guid}/cancel")]
        [Authorize(Roles = Roles.Patient)]
        [ProducesResponseType(typeof(AppointmentResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> Cancel(
            Guid id,
            CancellationToken cancellationToken)
        {
            var appointment = await _bookingService.CancelAsync(
                User.GetUserId(),
                id,
                cancellationToken);

            return Ok(appointment);
        }
    }
}
