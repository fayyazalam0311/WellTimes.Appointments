using AggregateService.Models;
using Microsoft.Extensions.Options;

namespace AggregateService.Clients
{
    public sealed class ServiceKeyHandler : DelegatingHandler
    {
        private readonly string _serviceKey;

        public ServiceKeyHandler(IOptions<InternalApiOptions> options)
        {
            _serviceKey = options.Value.ServiceKey;
        }

        protected override Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request, 
            CancellationToken cancellationToken)
        {
            request.Headers.Add(InternalApiHeaders.ServiceKey, _serviceKey);

            return base.SendAsync(request, cancellationToken);
        }
    }
}
