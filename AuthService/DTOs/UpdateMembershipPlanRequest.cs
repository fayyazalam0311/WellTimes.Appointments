using System.ComponentModel.DataAnnotations;

namespace AuthService.DTOs
{
    public class UpdateMembershipPlanRequest
    {
        [Required, MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;

        [Range(0.0, 1000000.0)]
        public decimal Price { get; set; }

        [Range(1, 3650)]
        public int DurationDays { get; set; }

        [Range(1, 1000)]
        public int MaxActiveBookings { get; set; }

        public bool IsActive { get; set; }
    }
}
