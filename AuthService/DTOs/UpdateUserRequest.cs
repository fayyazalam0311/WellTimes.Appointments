using System.ComponentModel.DataAnnotations;

namespace AuthService.DTOs
{
    public class UpdateUserRequest
    {
        [Required, MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required, EmailAddress, MaxLength(256)]
        public string Email { get; set; } = string.Empty;

        [Required, MaxLength(20)]
        public string Role { get; set; } = string.Empty;

        [MinLength(6), MaxLength(100)]
        public string? Password { get; set; }
    }
}
