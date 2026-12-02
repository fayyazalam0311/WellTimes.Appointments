namespace AuthService.Models
{
    public class MembershipSearchCriteria
    {
        public string? Term { get; init; }
        public MembershipStatus? Status { get; init; }
        public Guid? PlanId { get; init; }
        public int Page { get; init; } = 1;
        public int PageSize { get; init; } = 10;
    }
}
