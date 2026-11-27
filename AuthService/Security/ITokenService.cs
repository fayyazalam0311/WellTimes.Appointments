using AuthService.Models;

namespace AuthService.Security
{
    public interface ITokenService
    {
        TokenResult CreateToken(User user);
    }
}
