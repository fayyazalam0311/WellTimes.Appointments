using AuthService.DTOs;
using AuthService.Exceptions;
using AuthService.Models;
using AuthService.Repositories;

namespace AuthService.Services
{
    public class MembershipService : IMembershipService
    {
        private readonly IMembershipRepository _membershipRepository;
        private readonly TimeProvider _timeProvider;

        public MembershipService(IMembershipRepository membershipRepository, TimeProvider timeProvider)
        {
            _membershipRepository = membershipRepository;
            _timeProvider = timeProvider;
        }

        public async Task<MembershipResponse> SubscribeAsync(
            Guid userId, 
            SubscribeToPlanRequest request, 
            CancellationToken cancellationToken = default)
        {
            var planId = request.PlanId ?? throw new InvalidRequestException("Choose a membership plan.");
            
            var id = Guid.NewGuid();

            var nowUtc = Now();

            var result = await _membershipRepository.CreateAsync(id, userId, planId, nowUtc, cancellationToken);

            switch (result)
            {
                case MembershipWriteResult.Succeeded:
                    break;

                case MembershipWriteResult.PlanUnavailable:
                    throw new MembershipConflictException("This membership plan is not available.");

                case MembershipWriteResult.AlreadyActive:

                    throw new MembershipConflictException(
                        "You already have an active membership. Cancel it before subscribing to another plan.");

                default:
                    throw new InvalidOperationException($"Unexpected membership result: {result}.");
            }

            return await GetExistingAsync(id, nowUtc, cancellationToken);
        }

        public async Task<List<MembershipResponse>> GetMineAsync(
            Guid userId, 
            CancellationToken cancellationToken = default)
        {
            var memberships = await _membershipRepository.GetByUserAsync(userId, Now(), cancellationToken);
            return memberships.Select(ToResponse).ToList();
        }

        public async Task<MembershipResponse> GetByIdAsync(
            Guid id, 
            Guid requesterId, 
            bool isAdmin, 
            CancellationToken cancellationToken = default)
        {
            var membership = await GetExistingAsync(id, Now(), cancellationToken);

            if (!isAdmin && membership.UserId != requesterId)
            {
                throw new MembershipNotFoundException();
            }

            return membership;
        }

        public async Task<PagedResponse<MembershipResponse>> GetAllAsync(
            PagingRequest request, 
            CancellationToken cancellationToken = default)
        {
            var result = await _membershipRepository.GetAllAsync(request.Page, request.PageSize, Now(), cancellationToken);
            return ToPagedResponse(result);
        }

        public async Task<MembershipResponse> UpdateAsync(
            Guid id, 
            UpdateMembershipRequest request, 
            CancellationToken cancellationToken = default)
        {
            var planId = request.PlanId ?? throw new InvalidRequestException("Choose a membership plan.");
            
            var endDate = request.EndDate ?? throw new InvalidRequestException("Choose an end date.");
            
            var nowUtc = Now();

            var result = await _membershipRepository.UpdateAsync(id, planId, endDate.UtcDateTime, nowUtc, cancellationToken);

            switch (result)
            {
                case MembershipWriteResult.Succeeded:
                    break;

                case MembershipWriteResult.NotFound:
                    throw new MembershipNotFoundException();

                case MembershipWriteResult.PlanUnavailable:
                    throw new MembershipConflictException("The selected plan is not available.");

                case MembershipWriteResult.AlreadyCancelled:
                    throw new MembershipConflictException("A cancelled membership cannot be changed.");

                case MembershipWriteResult.AlreadyActive:
                    throw new MembershipConflictException("This member already has another active membership.");

                case MembershipWriteResult.InvalidDates:
                    throw new InvalidRequestException("The end date must be after the membership start date.");

                default:
                    throw new InvalidOperationException($"Unexpected membership result: {result}.");
            }

            return await GetExistingAsync(id, nowUtc, cancellationToken);
        }

        public async Task CancelAsync(
            Guid id, 
            Guid requesterId, 
            bool isAdmin, 
            CancellationToken cancellationToken = default)
        {
            var result = await _membershipRepository.CancelAsync(id, isAdmin ? null : requesterId, Now(), cancellationToken);

            switch (result)
            {
                case MembershipWriteResult.Succeeded:
                    return;

                case MembershipWriteResult.NotFound:
                    throw new MembershipNotFoundException();

                case MembershipWriteResult.AlreadyCancelled:
                    throw new MembershipConflictException("This membership is already cancelled.");

                case MembershipWriteResult.Expired:
                    throw new MembershipConflictException("An expired membership cannot be cancelled.");

                default:
                    throw new InvalidOperationException($"Unexpected membership result: {result}.");
            }
        }

        public async Task<PagedResponse<MembershipResponse>> SearchAsync(
            MembershipSearchRequest request, 
            CancellationToken cancellationToken = default)
        {
            var criteria = new MembershipSearchCriteria
            {
                Term = string.IsNullOrWhiteSpace(request.Term) ? null : request.Term.Trim(),
                Status = request.Status,
                PlanId = request.PlanId,
                Page = request.Page,
                PageSize = request.PageSize
            };

            var result = await _membershipRepository.SearchAsync(criteria, Now(), cancellationToken);
            return ToPagedResponse(result);
        }

        private DateTime Now() => _timeProvider.GetUtcNow().UtcDateTime;

        private async Task<MembershipResponse> GetExistingAsync(
            Guid id, 
            DateTime nowUtc, 
            CancellationToken cancellationToken)
        {
            var detail = await _membershipRepository.GetByIdAsync(id, nowUtc, cancellationToken)
                ?? throw new MembershipNotFoundException();

            return ToResponse(detail);
        }

        private static PagedResponse<MembershipResponse> ToPagedResponse(PagedResult<MembershipDetail> result) => new()
        {
            Items = result.Items.Select(ToResponse).ToList(),
            TotalCount = result.TotalCount,
            Page = result.Page,
            PageSize = result.PageSize
        };

        private static MembershipResponse ToResponse(MembershipDetail detail) => new()
        {
            Id = detail.Id,
            UserId = detail.UserId,
            UserFullName = detail.UserFullName,
            UserEmail = detail.UserEmail,
            PlanId = detail.PlanId,
            PlanName = detail.PlanName,
            PlanPrice = detail.PlanPrice,
            MaxActiveBookings = detail.MaxActiveBookings,
            StartDateUtc = detail.StartDateUtc,
            EndDateUtc = detail.EndDateUtc,
            Status = detail.Status.ToString(),
            CreatedAtUtc = detail.CreatedAtUtc,
            UpdatedAtUtc = detail.UpdatedAtUtc,
            CancelledAtUtc = detail.CancelledAtUtc
        };
    }
}
