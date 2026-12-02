using AppointmentService.DTOs;
using AppointmentService.Exceptions;
using AppointmentService.Models;
using AppointmentService.Repositories;

namespace AppointmentService.Services
{
    public class SlotService : ISlotService
    {
        private readonly ISlotRepository _slotRepository;
        private readonly TimeProvider _timeProvider;

        public SlotService(
            ISlotRepository slotRepository,
            TimeProvider timeProvider)
        {
            _slotRepository = slotRepository;
            _timeProvider = timeProvider;
        }

        // CREATE
        public async Task<SlotResponse> CreateAsync(
            Guid doctorId,
            string doctorName,
            CreateSlotRequest request,
            CancellationToken cancellationToken = default)
        {
            var (startUtc, endUtc) = ValidateTimes(request.StartTime, request.EndTime);

            var slot = new Slot
            {
                DoctorId = doctorId,
                DoctorName = doctorName,
                StartTimeUtc = startUtc,
                EndTimeUtc = endUtc
            };

            EnsureSucceeded(await _slotRepository.CreateAsync(slot, cancellationToken));

            return ToResponse(slot);
        }

        // READ
        public async Task<List<SlotResponse>> GetAvailableAsync(
            CancellationToken cancellationToken = default)
        {
            var nowUtc = _timeProvider.GetUtcNow().UtcDateTime;
            var slots = await _slotRepository.GetAvailableAsync(nowUtc, cancellationToken);

            return slots.Select(ToResponse).ToList();
        }

        public async Task<List<SlotResponse>> GetForDoctorAsync(
            Guid doctorId,
            CancellationToken cancellationToken = default)
        {
            var nowUtc = _timeProvider.GetUtcNow().UtcDateTime;
            var slots = await _slotRepository.GetByDoctorAsync(doctorId, nowUtc, cancellationToken);

            return slots.Select(ToResponse).ToList();
        }

        public async Task<SlotResponse> GetByIdAsync(
            Guid slotId,
            CancellationToken cancellationToken = default)
        {
            var slot = await _slotRepository.GetByIdAsync(slotId, cancellationToken)
                ?? throw new SlotNotFoundException();

            return ToResponse(slot);
        }

        // UPDATE
        public async Task<SlotResponse> UpdateAsync(
            Guid doctorId,
            Guid slotId,
            UpdateSlotRequest request,
            CancellationToken cancellationToken = default)
        {
            var (startUtc, endUtc) = ValidateTimes(request.StartTime, request.EndTime);

            EnsureSucceeded(await _slotRepository.UpdateTimesAsync(
                slotId,
                doctorId,
                startUtc,
                endUtc,
                cancellationToken));

            var slot = await _slotRepository.GetByIdAsync(slotId, cancellationToken)
                ?? throw new SlotNotFoundException();

            return ToResponse(slot);
        }

        // DELETE
        public async Task DeleteAsync(
            Guid doctorId,
            Guid slotId,
            CancellationToken cancellationToken = default)
        {
            EnsureSucceeded(await _slotRepository.DeleteAsync(
                slotId,
                doctorId,
                cancellationToken));
        }

        private (DateTime StartUtc, DateTime EndUtc) ValidateTimes(DateTimeOffset start, DateTimeOffset end)
        {
            var startUtc = start.UtcDateTime;
            var endUtc = end.UtcDateTime;
            var nowUtc = _timeProvider.GetUtcNow().UtcDateTime;

            if (endUtc <= startUtc)
            {
                throw new InvalidSlotException(
                    "End time must be after start time.");
            }

            if (startUtc <= nowUtc)
            {
                throw new InvalidSlotException(
                    "A slot must start in the future.");
            }

            return (startUtc, endUtc);
        }

        private static void EnsureSucceeded(SlotWriteResult result)
        {
            switch (result)
            {
                case SlotWriteResult.Succeeded:
                    return;
                case SlotWriteResult.NotFound:
                    throw new SlotNotFoundException();
                case SlotWriteResult.Overlap:
                    throw new SlotOverlapException();
                case SlotWriteResult.Booked:
                    throw new SlotInUseException(
                        "This slot is booked, so it cannot be deleted.");
                case SlotWriteResult.HasHistory:
                    throw new SlotInUseException(
                        "This slot has booking history, so it cannot be deleted. You can change its time instead.");
                default:
                    throw new InvalidOperationException($"Unexpected slot result: {result}.");
            }
        }

        private static SlotResponse ToResponse(Slot slot) => new()
        {
            Id = slot.Id,
            DoctorId = slot.DoctorId,
            DoctorName = slot.DoctorName,
            StartTimeUtc = slot.StartTimeUtc,
            EndTimeUtc = slot.EndTimeUtc,
            IsBooked = slot.IsBooked
        };
    }
}
