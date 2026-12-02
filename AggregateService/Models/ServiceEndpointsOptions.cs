namespace AggregateService.Models
{
    public class ServiceEndpointsOptions
    {
        public const string SectionName = "Services";

        public string AuthServiceUrl { get; set; } = string.Empty;
        public string AppointmentServiceUrl { get; set; } = string.Empty;
    }
}
