using System.ComponentModel.DataAnnotations;

namespace AuthService.DTOs
{
    public class UpdateMembershipRequest
    {
        [Required]
        public Guid? PlanId { get; set; }

        [Required]
        public DateTimeOffset? EndDate { get; set; }
    }
}
