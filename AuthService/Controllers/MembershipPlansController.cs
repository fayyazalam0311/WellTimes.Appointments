using AuthService.Models;
using AuthService.DTOs;
using AuthService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuthService.Controllers
{
    [ApiController]
    [Route("api/membership-plans")]
    [Authorize]
    public class MembershipPlansController : ControllerBase
    {
        private readonly IMembershipPlanService _planService;

        public MembershipPlansController(IMembershipPlanService planService)
        {
            _planService = planService;
        }

        [HttpGet]
        [ProducesResponseType(typeof(List<MembershipPlanResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAll([FromQuery] bool includeInactive, CancellationToken cancellationToken)
        {
            var showInactive = includeInactive && User.IsInRole(Role.Admin);
            var plans = await _planService.GetAllAsync(showInactive, cancellationToken);
            return Ok(plans);
        }

        [HttpGet("search")]
        [Authorize(Roles = Role.Admin)]
        [ProducesResponseType(typeof(PagedResponse<MembershipPlanResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> Search([FromQuery] MembershipPlanSearchRequest request, CancellationToken cancellationToken)
        {
            var result = await _planService.SearchAsync(request, cancellationToken);
            return Ok(result);
        }

        [HttpGet("{id:guid}")]
        [ProducesResponseType(typeof(MembershipPlanResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
        {
            var plan = await _planService.GetByIdAsync(id, cancellationToken);
            return Ok(plan);
        }

        [HttpPost]
        [Authorize(Roles = Role.Admin)]
        [ProducesResponseType(typeof(MembershipPlanResponse), StatusCodes.Status201Created)]
        public async Task<IActionResult> Create(CreateMembershipPlanRequest request, CancellationToken cancellationToken)
        {
            var plan = await _planService.CreateAsync(request, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = plan.Id }, plan);
        }

        [HttpPut("{id:guid}")]
        [Authorize(Roles = Role.Admin)]
        [ProducesResponseType(typeof(MembershipPlanResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> Update(Guid id, UpdateMembershipPlanRequest request, CancellationToken cancellationToken)
        {
            var plan = await _planService.UpdateAsync(id, request, cancellationToken);
            return Ok(plan);
        }

        [HttpDelete("{id:guid}")]
        [Authorize(Roles = Role.Admin)]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
        {
            await _planService.DeleteAsync(id, cancellationToken);
            return NoContent();
        }
    }
}
