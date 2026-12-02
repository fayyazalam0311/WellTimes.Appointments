using System.Security.Claims;
using AuthService.Exceptions;

namespace AuthService.Security
{
    public static class UserClaimsExtensions
    {
        public static Guid GetUserId(this ClaimsPrincipal user)
        {
            var value = user.FindFirst("sub")?.Value;

            if (!Guid.TryParse(value, out var userId))
            {
                throw new InvalidTokenException();
            }

            return userId;
        }
    }
}
