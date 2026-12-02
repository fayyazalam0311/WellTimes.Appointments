using AppointmentService.DTOs;
using AppointmentService.Models;
using AppointmentService.Security;
using AppointmentService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AppointmentService.Controllers
{
    [ApiController]
    [Route("api/slots")]
    [Authorize]
    public class SlotsController : ControllerBase
    {
        private readonly ISlotService _slotService;

        public SlotsController(ISlotService slotService)
        {
            _slotService = slotService;
        }

        // CREATE
        [HttpPost]
        [Authorize(Roles = Roles.Doctor)]
        [ProducesResponseType(typeof(SlotResponse), StatusCodes.Status201Created)]
        public async Task<IActionResult> Create(
            CreateSlotRequest request,
            CancellationToken cancellationToken)
        {
            var slot = await _slotService.CreateAsync(
                User.GetUserId(),
                User.GetUserName(),
                request,
                cancellationToken);

            return CreatedAtAction(nameof(GetById), new { id = slot.Id }, slot);
        }

        // READ (Get All — open/bookable slots)
        [HttpGet]
        [ProducesResponseType(typeof(List<SlotResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
        {
            var slots = await _slotService.GetAvailableAsync(cancellationToken);
            return Ok(slots);
        }

        [HttpGet("available")]
        [ProducesResponseType(typeof(List<SlotResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAvailable(CancellationToken cancellationToken)
        {
            var slots = await _slotService.GetAvailableAsync(cancellationToken);
            return Ok(slots);
        }

        [HttpGet("mine")]
        [Authorize(Roles = Roles.Doctor)]
        [ProducesResponseType(typeof(List<SlotResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetMine(CancellationToken cancellationToken)
        {
            var slots = await _slotService.GetForDoctorAsync(
                User.GetUserId(),
                cancellationToken);

            return Ok(slots);
        }

        // READ (Get By ID)
        [HttpGet("{id:guid}")]
        [ProducesResponseType(typeof(SlotResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetById(
            Guid id,
            CancellationToken cancellationToken)
        {
            var slot = await _slotService.GetByIdAsync(id, cancellationToken);
            return Ok(slot);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        [Authorize(Roles = Roles.Doctor)]
        [ProducesResponseType(typeof(SlotResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> Update(
            Guid id,
            UpdateSlotRequest request,
            CancellationToken cancellationToken)
        {
            var slot = await _slotService.UpdateAsync(
                User.GetUserId(),
                id,
                request,
                cancellationToken);

            return Ok(slot);
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        [Authorize(Roles = Roles.Doctor)]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        public async Task<IActionResult> Delete(
            Guid id,
            CancellationToken cancellationToken)
        {
            await _slotService.DeleteAsync(
                User.GetUserId(),
                id,
                cancellationToken);

            return NoContent();
        }
    }
}
