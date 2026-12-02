namespace AuthService.Models
{
    public class MembershipPlanSearchCriteria
    {
        public string? Term { get; init; }
        public bool? IsActive { get; init; }
        public int Page { get; init; } = 1;
        public int PageSize { get; init; } = 10;
    }
}
