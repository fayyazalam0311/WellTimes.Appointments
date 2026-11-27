using AuthService.DTOs;
using AuthService.Models;
using AuthService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuthService.Controllers
{
    [ApiController]
    [Route("api/admin")]
    [Authorize(Roles = Role.Admin)]
    public class AdminController : ControllerBase
    {
        private readonly IAdminService _adminService;

        public AdminController(IAdminService adminService)
        {
            _adminService = adminService;
        }

        // CREATE
        [HttpPost("doctors")]
        [ProducesResponseType(typeof(UserResponse), StatusCodes.Status201Created)]
        public async Task<IActionResult> CreateDoctorAsync(
            RegisterRequest request,
            CancellationToken cancellationToken)
        {
            var doctor = await _adminService.CreateDoctorAsync(
                request,
                cancellationToken);

            return StatusCode(StatusCodes.Status201Created, doctor);
        }
    }
}
