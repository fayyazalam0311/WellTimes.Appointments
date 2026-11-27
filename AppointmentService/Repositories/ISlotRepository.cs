using AppointmentService.Models;

namespace AppointmentService.Repositories
{
    public interface ISlotRepository
    {
        // CREATE
        Task<SlotWriteResult> CreateAsync(
            Slot slot,
            CancellationToken cancellationToken = default);

        // READ
        Task<Slot?> GetByIdAsync(
            Guid id,
            CancellationToken cancellationToken = default);

        Task<IReadOnlyList<Slot>> GetAvailableAsync(
            DateTime fromUtc,
            CancellationToken cancellationToken = default);

        Task<IReadOnlyList<Slot>> GetByDoctorAsync(
            Guid doctorId,
            DateTime fromUtc,
            CancellationToken cancellationToken = default);

        // UPDATE
        Task<SlotWriteResult> UpdateTimesAsync(
            Guid slotId,
            Guid doctorId,
            DateTime startUtc,
            DateTime endUtc,
            CancellationToken cancellationToken = default);

        // DELETE
        Task<SlotWriteResult> DeleteAsync(
            Guid slotId,
            Guid doctorId,
            CancellationToken cancellationToken = default);
    }
}
