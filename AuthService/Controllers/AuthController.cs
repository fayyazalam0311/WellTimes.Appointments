using AuthService.DTOs;
using AuthService.Services;
using Microsoft.AspNetCore.Mvc;

namespace AuthService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAccountService _accountService;

        public AuthController(IAccountService accountService)
        {
            _accountService = accountService;
        }

        // CREATE
        [HttpPost("register")]
        public async Task<ActionResult<UserResponse>> RegisterAsync(
            RegisterRequest request,
            CancellationToken cancellationToken)
        {
            UserResponse user = await _accountService.RegisterAsync(
                request,
                cancellationToken);

            return StatusCode(StatusCodes.Status201Created, user);
        }

        // READ (authenticate / issue token)
        [HttpPost("login")]
        [ProducesResponseType(typeof(LoginResponse), StatusCodes.Status200OK)]
        public async Task<IActionResult> LoginAsync(
            LoginRequest request,
            CancellationToken cancellationToken)
        {
            var response = await _accountService.LoginAsync(
                request,
                cancellationToken);

            return Ok(response);
        }
    }
}
