using System.Security.Cryptography;
using System.Text;
using AuthService.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Extensions.Options;

namespace AuthService.Security
{
    public class ServiceKeyAuthorizationFilter : IAuthorizationFilter
    {
        private readonly byte[] _expectedKey;

        public ServiceKeyAuthorizationFilter(IOptions<InternalApiOptions> options)
        {
            _expectedKey = Encoding.UTF8.GetBytes(options.Value.ServiceKey);
        }

        public void OnAuthorization(AuthorizationFilterContext context)
        {
            var provided = context.HttpContext
                .Request
                .Headers[InternalApiHeaders.ServiceKey]
                .ToString();
            
            var providedBytes = Encoding.UTF8
                .GetBytes(provided);

            if (_expectedKey.Length == 0 
                || !CryptographicOperations.FixedTimeEquals(providedBytes, _expectedKey))
            {
                context.Result = new UnauthorizedResult();
            }
        }

    }
}
