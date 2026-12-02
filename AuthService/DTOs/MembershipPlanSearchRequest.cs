using System.ComponentModel.DataAnnotations;

namespace AuthService.DTOs
{
    public class MembershipPlanSearchRequest : PagingRequest
    {
        [MaxLength(100)]
        public string? Term { get; set; }

        public bool? IsActive { get; set; }
    }
}
