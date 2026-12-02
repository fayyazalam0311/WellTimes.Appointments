using AppointmentService.Data;
using AppointmentService.Models;
using Dapper;
using Microsoft.Data.SqlClient;

namespace AppointmentService.Repositories
{
    public class AppointmentRepository : IAppointmentRepository
    {
        private const int UniqueIndexViolation = 2601;
        private const int UniqueConstraintViolation = 2627;

        private readonly ISqlConnectionFactory _connectionFactory;

        public AppointmentRepository(ISqlConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        // CREATE
        public async Task<bool> TryBookAsync(
            Appointment appointment,
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            try
            {
                return await connection.ExecuteScalarAsync<bool>(
                    StoredProcedure.Command(
                        StoredProcedures.Appointments.Book,
                        new
                        {
                            appointment.Id,
                            appointment.SlotId,
                            appointment.PatientId,
                            appointment.PatientName,
                            appointment.CreatedAtUtc
                        },
                        cancellationToken: cancellationToken));
            }
            catch (SqlException exception) when (
                exception.Number is UniqueIndexViolation or UniqueConstraintViolation)
            {
                return false;
            }
        }

        // READ
        public async Task<AppointmentDetail?> GetByIdAsync(
            Guid id,
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            return await connection.QuerySingleOrDefaultAsync<AppointmentDetail>(
                StoredProcedure.Command(
                    StoredProcedures.Appointments.GetById,
                    new { Id = id },
                    cancellationToken: cancellationToken));
        }

        public async Task<IReadOnlyList<AppointmentDetail>> GetByPatientAsync(
            Guid patientId,
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var appointments = await connection.QueryAsync<AppointmentDetail>(
                StoredProcedure.Command(
                    StoredProcedures.Appointments.GetByPatient,
                    new { PatientId = patientId },
                    cancellationToken: cancellationToken));

            return appointments.AsList();
        }

        public async Task<IReadOnlyList<AppointmentDetail>> GetByDoctorAsync(
            Guid doctorId,
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var appointments = await connection.QueryAsync<AppointmentDetail>(
                StoredProcedure.Command(
                    StoredProcedures.Appointments.GetByDoctor,
                    new { DoctorId = doctorId },
                    cancellationToken: cancellationToken));

            return appointments.AsList();
        }

        public async Task<IReadOnlyList<AppointmentDetail>> GetAllAsync(
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var appointments = await connection.QueryAsync<AppointmentDetail>(
                StoredProcedure.Command(
                    StoredProcedures.Appointments.GetAll,
                    cancellationToken: cancellationToken));

            return appointments.AsList();
        }

        // UPDATE / soft-delete (cancel)
        public async Task<AppointmentCancelResult> CancelAsync(
            Guid appointmentId,
            Guid patientId,
            DateTime nowUtc,
            CancellationToken cancellationToken = default)
        {
            await using var connection = await _connectionFactory
                .CreateOpenConnectionAsync(cancellationToken);

            var result = await connection.ExecuteScalarAsync<int>(
                StoredProcedure.Command(
                    StoredProcedures.Appointments.Cancel,
                    new
                    {
                        AppointmentId = appointmentId,
                        PatientId = patientId,
                        NowUtc = nowUtc
                    },
                    cancellationToken: cancellationToken));

            return (AppointmentCancelResult)result;
        }
    }
}
