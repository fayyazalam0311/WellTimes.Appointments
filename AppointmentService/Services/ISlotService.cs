using AppointmentService.DTOs;

namespace AppointmentService.Services
{
    public interface ISlotService
    {
        // CREATE
        Task<SlotResponse> CreateAsync(
            Guid doctorId,
            string doctorName,
            CreateSlotRequest request,
            CancellationToken cancellationToken = default);

        // READ
        Task<List<SlotResponse>> GetAvailableAsync(
            CancellationToken cancellationToken = default);

        Task<List<SlotResponse>> GetForDoctorAsync(
            Guid doctorId,
            CancellationToken cancellationToken = default);

        Task<SlotResponse> GetByIdAsync(
            Guid slotId,
            CancellationToken cancellationToken = default);

        // UPDATE
        Task<SlotResponse> UpdateAsync(
            Guid doctorId,
            Guid slotId,
            UpdateSlotRequest request,
            CancellationToken cancellationToken = default);

        // DELETE
        Task DeleteAsync(
            Guid doctorId,
            Guid slotId,
            CancellationToken cancellationToken = default);
    }
}
