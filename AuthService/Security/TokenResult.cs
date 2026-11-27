namespace AuthService.Security
{
    public record TokenResult(string Token, DateTime ExpiresAtUtc);
}
