using AuthService.DTOs;
using AuthService.Security;
using AuthService.Services;
using Microsoft.AspNetCore.Mvc;

namespace AuthService.Controllers
{
    [ApiController]
    [Route("api/internal/users")]
    [ServiceFilter(typeof(ServiceKeyAuthorizationFilter))]
    public class InternalUsersController : ControllerBase
    {
        private readonly IUserDirectoryService _userDirectoryService;

        public InternalUsersController(IUserDirectoryService userDirectoryService)
        {
            _userDirectoryService = userDirectoryService;
        }

        [HttpGet]
        [ProducesResponseType(typeof(List<UserSummaryResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetSummaries(
            [FromQuery] Guid[] ids, 
            CancellationToken cancellationToken)
        {
            var summaries = await _userDirectoryService
                .GetSummariesAsync(ids, cancellationToken);

            return Ok(summaries);
        }

    }
}
