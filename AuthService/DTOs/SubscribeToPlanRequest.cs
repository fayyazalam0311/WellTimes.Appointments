using System.ComponentModel.DataAnnotations;

namespace AuthService.DTOs
{
    public class SubscribeToPlanRequest
    {
        [Required]
        public Guid? PlanId { get; set; }
    }
}
