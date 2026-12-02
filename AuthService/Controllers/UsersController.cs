using AuthService.DTOs;
using AuthService.Models;
using AuthService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuthService.Controllers
{
    [ApiController]
    [Route("api/users")]
    [Authorize(Roles = Role.Admin)]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _userService;

        public UsersController(IUserService userService)
        {
            _userService = userService;
        }

        // CREATE
        [HttpPost]
        [ProducesResponseType(typeof(UserResponse), StatusCodes.Status201Created)]
        public async Task<IActionResult> Create(
            [FromQuery] string role,
            RegisterRequest request,
            CancellationToken cancellationToken)
        {
            var user = await _userService.CreateAsync(
                request,
                string.IsNullOrWhiteSpace(role) ? Role.Patient : role,
                cancellationToken);

            return CreatedAtAction(nameof(GetById), new { id = user.Id }, user);
        }

        // READ
        [HttpGet]
        [ProducesResponseType(typeof(List<UserResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAll(
            [FromQuery] string? role,
            CancellationToken cancellationToken)
        {
            var users = await _userService.GetAllAsync(role, cancellationToken);
            return Ok(users);
        }

        [HttpGet("{id:guid}")]
        [ProducesResponseType(typeof(UserResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetById(
            Guid id,
            CancellationToken cancellationToken)
        {
            var user = await _userService.GetByIdAsync(id, cancellationToken);
            return Ok(user);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        [ProducesResponseType(typeof(UserResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> Update(
            Guid id,
            UpdateUserRequest request,
            CancellationToken cancellationToken)
        {
            var user = await _userService.UpdateAsync(id, request, cancellationToken);
            return Ok(user);
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        public async Task<IActionResult> Delete(
            Guid id,
            CancellationToken cancellationToken)
        {
            await _userService.DeleteAsync(id, cancellationToken);
            return NoContent();
        }
    }
}
