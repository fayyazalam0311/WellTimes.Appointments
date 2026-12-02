using AuthService.Models;
using AuthService.DTOs;
using AuthService.Security;
using AuthService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuthService.Controllers
{
    [ApiController]
    [Route("api/memberships")]
    [Authorize]
    public class MembershipsController : ControllerBase
    {
        private readonly IMembershipService _membershipService;

        public MembershipsController(IMembershipService membershipService)
        {
            _membershipService = membershipService;
        }

        [HttpPost]
        [Authorize(Roles = Role.Patient)]
        [ProducesResponseType(typeof(MembershipResponse), StatusCodes.Status201Created)]
        public async Task<IActionResult> Subscribe(SubscribeToPlanRequest request, CancellationToken cancellationToken)
        {
            var membership = await _membershipService.SubscribeAsync(User.GetUserId(), request, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = membership.Id }, membership);
        }

        [HttpGet]
        [Authorize(Roles = Role.Admin)]
        [ProducesResponseType(typeof(PagedResponse<MembershipResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAll([FromQuery] PagingRequest request, CancellationToken cancellationToken)
        {
            var result = await _membershipService.GetAllAsync(request, cancellationToken);
            return Ok(result);
        }

        [HttpGet("search")]
        [Authorize(Roles = Role.Admin)]
        [ProducesResponseType(typeof(PagedResponse<MembershipResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> Search([FromQuery] MembershipSearchRequest request, CancellationToken cancellationToken)
        {
            var result = await _membershipService.SearchAsync(request, cancellationToken);
            return Ok(result);
        }

        [HttpGet("me")]
        [Authorize(Roles = Role.Patient)]
        [ProducesResponseType(typeof(List<MembershipResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetMine(CancellationToken cancellationToken)
        {
            var memberships = await _membershipService.GetMineAsync(User.GetUserId(), cancellationToken);
            return Ok(memberships);
        }

        [HttpGet("{id:guid}")]
        [Authorize(Roles = Role.Patient + "," + Role.Admin)]
        [ProducesResponseType(typeof(MembershipResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
        {
            var membership = await _membershipService.GetByIdAsync(
                id, User.GetUserId(), User.IsInRole(Role.Admin), cancellationToken);
            return Ok(membership);
        }

        [HttpPut("{id:guid}")]
        [Authorize(Roles = Role.Admin)]
        [ProducesResponseType(typeof(MembershipResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> Update(Guid id, UpdateMembershipRequest request, CancellationToken cancellationToken)
        {
            var membership = await _membershipService.UpdateAsync(id, request, cancellationToken);
            return Ok(membership);
        }

        [HttpDelete("{id:guid}")]
        [Authorize(Roles = Role.Patient + "," + Role.Admin)]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        public async Task<IActionResult> Cancel(Guid id, CancellationToken cancellationToken)
        {
            await _membershipService.CancelAsync(id, User.GetUserId(), User.IsInRole(Role.Admin), cancellationToken);
            return NoContent();
        }
    }
}
