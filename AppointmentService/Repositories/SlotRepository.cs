using AppointmentService.Data;
using AppointmentService.Models;
using Dapper;

namespace AppointmentService.Repositories
{
    public class SlotRepository : ISlotRepository
    {
        private readonly ISqlConnectionFactory _connectionFactory;

        public SlotRepository(ISqlConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        // CREATE
        public async Task<SlotWriteResult> CreateAsync(
            Slot slot,
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var result = await connection.ExecuteScalarAsync<int>(
                StoredProcedure.Command(
                    StoredProcedures.Slots.Create,
                    new
                    {
                        slot.Id,
                        slot.DoctorId,
                        slot.DoctorName,
                        slot.StartTimeUtc,
                        slot.EndTimeUtc,
                        slot.CreatedAtUtc
                    },
                    cancellationToken: cancellationToken));

            return (SlotWriteResult)result;
        }

        // READ
        public async Task<Slot?> GetByIdAsync(
            Guid id,
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            return await connection.QuerySingleOrDefaultAsync<Slot>(
                StoredProcedure.Command(
                    StoredProcedures.Slots.GetById,
                    new 
                    { 
                        Id = id 
                    },
                    cancellationToken: cancellationToken));
        }

        public async Task<IReadOnlyList<Slot>> GetAvailableAsync(
            DateTime fromUtc,
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var slots = await connection.QueryAsync<Slot>(
                StoredProcedure.Command(
                    StoredProcedures.Slots.GetAvailable,
                    new 
                    { 
                        FromUtc = fromUtc 
                    },
                    cancellationToken: cancellationToken));

            return slots.AsList();
        }

        public async Task<IReadOnlyList<Slot>> GetByDoctorAsync(
            Guid doctorId,
            DateTime fromUtc,
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var slots = await connection.QueryAsync<Slot>(
                StoredProcedure.Command(
                    StoredProcedures.Slots.GetByDoctor,
                    new 
                    { 
                        DoctorId = doctorId, 
                        FromUtc = fromUtc 
                    },
                    cancellationToken: cancellationToken));

            return slots.AsList();
        }

        // UPDATE
        public async Task<SlotWriteResult> UpdateTimesAsync(
            Guid slotId,
            Guid doctorId,
            DateTime startUtc,
            DateTime endUtc,
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var result = await connection.ExecuteScalarAsync<int>(
                StoredProcedure.Command(
                    StoredProcedures.Slots.UpdateTimes,
                    new
                    {
                        SlotId = slotId,
                        DoctorId = doctorId,
                        StartTimeUtc = startUtc,
                        EndTimeUtc = endUtc
                    },
                    cancellationToken: cancellationToken));

            return (SlotWriteResult)result;
        }

        // DELETE
        public async Task<SlotWriteResult> DeleteAsync(
            Guid slotId,
            Guid doctorId,
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var result = await connection.ExecuteScalarAsync<int>(
                StoredProcedure.Command(
                    StoredProcedures.Slots.Delete,
                    new 
                    { 
                        SlotId = slotId, 
                        DoctorId = doctorId 
                    },
                    cancellationToken: cancellationToken));

            return (SlotWriteResult)result;
        }
    }
}
