namespace AggregateService.DTOs
{
    public class AppointmentOverviewListResponse
    {
        public List<AppointmentOverviewResponse> Items { get; set; } = new();
        public List<string> Warnings { get; set; } = new();
    }
}
