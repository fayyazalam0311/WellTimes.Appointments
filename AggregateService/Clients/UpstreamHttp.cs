using System.Text.Json;
using AggregateService.Exceptions;
using AggregateService.Models;

namespace AggregateService.Clients
{
    internal static class UpstreamHttp
    {
        public static async Task<T> GetAsync<T>(
            HttpClient client,
            string serviceName,
            string path,
            bool passThroughClientErrors,
            CancellationToken cancellationToken)
        {
            HttpResponseMessage response;

            try
            {
                response = await client.GetAsync(path, cancellationToken);
            }
            catch (Exception exception) when (!cancellationToken.IsCancellationRequested)
            {
                throw UpstreamServiceException.Unavailable(serviceName, exception);
            }

            using (response)
            {
                var statusCode = (int)response.StatusCode;

                if (response.IsSuccessStatusCode)
                {
                    try
                    {
                        var result = await response.Content.ReadFromJsonAsync<T>(cancellationToken);
                        
                        return result ?? throw UpstreamServiceException.Failed(serviceName);
                    }
                    catch (Exception exception) when (exception is JsonException or NotSupportedException)
                    {
                        throw UpstreamServiceException.Failed(serviceName, exception);
                    }
                }

                if (passThroughClientErrors && statusCode is >= 400 and < 500)
                {
                    var message = await ReadMessageAsync(response, statusCode, cancellationToken);
                    
                    throw UpstreamServiceException.Rejected(serviceName, statusCode, message);
                }

                throw UpstreamServiceException.Failed(serviceName);
            }
        }

        private static async Task<string> ReadMessageAsync(
            HttpResponseMessage response, int statusCode, CancellationToken cancellationToken)
        {
            try
            {
                var body = await response.Content.ReadFromJsonAsync<UpstreamErrorBody>(cancellationToken);

                if (!string.IsNullOrWhiteSpace(body?.Message))
                {
                    return body.Message;
                }
            }
            catch (Exception exception) when (exception is JsonException or NotSupportedException)
            {
                // The body is empty or not in our error format. Use a fallback message.
            }

            return statusCode switch
            {
                401 => "Your session has expired. Please sign in again.",
                403 => "You do not have permission to do that.",
                404 => "The requested item was not found.",
                _ => "The request could not be completed."
            };
        }
    }
}
