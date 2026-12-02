using AuthService.DTOs;
using AuthService.Exceptions;
using AuthService.Models;
using AuthService.Repositories;

namespace AuthService.Services
{
    public class MembershipPlanService : IMembershipPlanService
    {
        private readonly IMembershipPlanRepository _planRepository;
        private readonly TimeProvider _timeProvider;

        public MembershipPlanService(IMembershipPlanRepository planRepository, TimeProvider timeProvider)
        {
            _planRepository = planRepository;
            _timeProvider = timeProvider;
        }

        public async Task<MembershipPlanResponse> CreateAsync(
            CreateMembershipPlanRequest request, 
            CancellationToken cancellationToken = default)
        {
            var plan = new MembershipPlan
            {
                Name = request.Name.Trim(),
                Description = request.Description.Trim(),
                Price = Math.Round(request.Price, 2, MidpointRounding.AwayFromZero),
                DurationDays = request.DurationDays,
                MaxActiveBookings = request.MaxActiveBookings,
                CreatedAtUtc = Now()
            };

            EnsureSucceeded(await _planRepository.CreateAsync(plan, cancellationToken), plan.Name);

            return ToResponse(plan);
        }

        public async Task<List<MembershipPlanResponse>> GetAllAsync(
            bool includeInactive, 
            CancellationToken cancellationToken = default)
        {
            var plans = await _planRepository.GetAllAsync(activeOnly: !includeInactive, cancellationToken);

            return plans.Select(ToResponse).ToList();
        }

        public async Task<MembershipPlanResponse> GetByIdAsync(
            Guid id, 
            CancellationToken cancellationToken = default)
        {
            var plan = await _planRepository.GetByIdAsync(id, cancellationToken)
                ?? throw new MembershipPlanNotFoundException();

            return ToResponse(plan);
        }

        public async Task<MembershipPlanResponse> UpdateAsync(
            Guid id, 
            UpdateMembershipPlanRequest request, 
            CancellationToken cancellationToken = default)
        {
            var plan = new MembershipPlan
            {
                Id = id,
                Name = request.Name.Trim(),
                Description = request.Description.Trim(),
                Price = Math.Round(request.Price, 2, MidpointRounding.AwayFromZero),
                DurationDays = request.DurationDays,
                MaxActiveBookings = request.MaxActiveBookings,
                IsActive = request.IsActive,
                UpdatedAtUtc = Now()
            };

            EnsureSucceeded(await _planRepository.UpdateAsync(plan, cancellationToken), plan.Name);

            return await GetByIdAsync(id, cancellationToken);
        }

        public async Task DeleteAsync(
            Guid id, 
            CancellationToken cancellationToken = default)
        {
            EnsureSucceeded(await _planRepository.DeleteAsync(id, Now(), cancellationToken), string.Empty);
        }

        public async Task<PagedResponse<MembershipPlanResponse>> SearchAsync(
            MembershipPlanSearchRequest request, 
            CancellationToken cancellationToken = default)
        {
            var criteria = new MembershipPlanSearchCriteria
            {
                Term = string.IsNullOrWhiteSpace(request.Term) ? null : request.Term.Trim(),
                IsActive = request.IsActive,
                Page = request.Page,
                PageSize = request.PageSize
            };

            var result = await _planRepository.SearchAsync(criteria, cancellationToken);

            return new PagedResponse<MembershipPlanResponse>
            {
                Items = result.Items.Select(ToResponse).ToList(),
                TotalCount = result.TotalCount,
                Page = result.Page,
                PageSize = result.PageSize
            };
        }

        private DateTime Now() => _timeProvider.GetUtcNow().UtcDateTime;

        private static void EnsureSucceeded(
            MembershipPlanWriteResult result, 
            string planName)
        {
            switch (result)
            {
                case MembershipPlanWriteResult.Succeeded:
                    return;
                case MembershipPlanWriteResult.NotFound:
                    throw new MembershipPlanNotFoundException();
                case MembershipPlanWriteResult.DuplicateName:
                    throw new MembershipPlanNameExistsException(planName);
                default:
                    throw new InvalidOperationException($"Unexpected membership plan result: {result}.");
            }
        }

        private static MembershipPlanResponse ToResponse(MembershipPlan plan) => new()
        {
            Id = plan.Id,
            Name = plan.Name,
            Description = plan.Description,
            Price = plan.Price,
            DurationDays = plan.DurationDays,
            MaxActiveBookings = plan.MaxActiveBookings,
            IsActive = plan.IsActive,
            CreatedAtUtc = plan.CreatedAtUtc,
            UpdatedAtUtc = plan.UpdatedAtUtc
        };
    }
}
