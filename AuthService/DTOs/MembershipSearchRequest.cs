using System.ComponentModel.DataAnnotations;
using AuthService.Models;

namespace AuthService.DTOs
{
    public class MembershipSearchRequest : PagingRequest
    {
        [MaxLength(100)]
        public string? Term { get; set; }

        public MembershipStatus? Status { get; set; }

        public Guid? PlanId { get; set; }
    }
}
