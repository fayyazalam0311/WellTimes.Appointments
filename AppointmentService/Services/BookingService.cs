using AppointmentService.DTOs;
using AppointmentService.Exceptions;
using AppointmentService.Models;
using AppointmentService.Repositories;

namespace AppointmentService.Services
{
    public class BookingService : IBookingService
    {
        private readonly ISlotRepository _slotRepository;
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly TimeProvider _timeProvider;

        public BookingService(
            ISlotRepository slotRepository,
            IAppointmentRepository appointmentRepository,
            TimeProvider timeProvider)
        {
            _slotRepository = slotRepository;
            _appointmentRepository = appointmentRepository;
            _timeProvider = timeProvider;
        }

        // CREATE
        public async Task<AppointmentResponse> BookAsync(
            Guid patientId,
            string patientName,
            BookAppointmentRequest request,
            CancellationToken cancellationToken = default)
        {
            var slot = await _slotRepository.GetByIdAsync(request.SlotId, cancellationToken)
                ?? throw new SlotNotFoundException();

            var nowUtc = _timeProvider.GetUtcNow().UtcDateTime;

            if (slot.StartTimeUtc <= nowUtc)
            {
                throw new InvalidAppointmentOperationException(
                    "This slot has already started or passed.");
            }

            if (slot.IsBooked)
            {
                throw new SlotAlreadyBookedException();
            }

            var appointment = new Appointment
            {
                SlotId = slot.Id,
                PatientId = patientId,
                PatientName = patientName
            };

            var booked = await _appointmentRepository.TryBookAsync(appointment, cancellationToken);

            if (!booked)
            {
                throw new SlotAlreadyBookedException();
            }

            return new AppointmentResponse
            {
                Id = appointment.Id,
                SlotId = appointment.SlotId,
                PatientId = appointment.PatientId,
                PatientName = appointment.PatientName,
                DoctorId = slot.DoctorId,
                DoctorName = slot.DoctorName,
                StartTimeUtc = slot.StartTimeUtc,
                EndTimeUtc = slot.EndTimeUtc,
                Status = appointment.Status.ToString(),
                CreatedAtUtc = appointment.CreatedAtUtc,
                CancelledAtUtc = appointment.CancelledAtUtc
            };
        }

        // READ
        public async Task<List<AppointmentResponse>> GetAllAsync(
            CancellationToken cancellationToken = default)
        {
            var appointments = await _appointmentRepository.GetAllAsync(cancellationToken);
            return appointments.Select(ToResponse).ToList();
        }

        public async Task<List<AppointmentResponse>> GetForPatientAsync(
            Guid patientId,
            CancellationToken cancellationToken = default)
        {
            var appointments = await _appointmentRepository.GetByPatientAsync(
                patientId,
                cancellationToken);

            return appointments.Select(ToResponse).ToList();
        }

        public async Task<List<AppointmentResponse>> GetForDoctorAsync(
            Guid doctorId,
            CancellationToken cancellationToken = default)
        {
            var appointments = await _appointmentRepository.GetByDoctorAsync(
                doctorId,
                cancellationToken);

            return appointments.Select(ToResponse).ToList();
        }

        public async Task<AppointmentResponse> GetByIdAsync(
            Guid appointmentId,
            Guid requesterId,
            bool isAdmin,
            bool isDoctor,
            CancellationToken cancellationToken = default)
        {
            var detail = await _appointmentRepository.GetByIdAsync(appointmentId, cancellationToken)
                ?? throw new AppointmentNotFoundException();

            if (isAdmin)
            {
                return ToResponse(detail);
            }

            if (isDoctor && detail.DoctorId == requesterId)
            {
                return ToResponse(detail);
            }

            if (detail.PatientId == requesterId)
            {
                return ToResponse(detail);
            }

            throw new AppointmentNotFoundException();
        }

        // UPDATE / DELETE (cancel)
        public async Task<AppointmentResponse> CancelAsync(
            Guid patientId,
            Guid appointmentId,
            CancellationToken cancellationToken = default)
        {
            var nowUtc = _timeProvider.GetUtcNow().UtcDateTime;

            var result = await _appointmentRepository.CancelAsync(
                appointmentId,
                patientId,
                nowUtc,
                cancellationToken);

            EnsureCancelled(result);

            var detail = await _appointmentRepository.GetByIdAsync(appointmentId, cancellationToken)
                ?? throw new AppointmentNotFoundException();

            return ToResponse(detail);
        }

        private static void EnsureCancelled(AppointmentCancelResult result)
        {
            switch (result)
            {
                case AppointmentCancelResult.Succeeded:
                    return;
                case AppointmentCancelResult.NotFound:
                    throw new AppointmentNotFoundException();
                case AppointmentCancelResult.AlreadyCancelled:
                    throw new InvalidAppointmentOperationException(
                        "This appointment is already cancelled.");
                case AppointmentCancelResult.AlreadyStarted:
                    throw new InvalidAppointmentOperationException(
                        "An appointment that has already started cannot be cancelled.");
                default:
                    throw new InvalidOperationException($"Unexpected cancel result: {result}.");
            }
        }

        private static AppointmentResponse ToResponse(AppointmentDetail detail) => new()
        {
            Id = detail.Id,
            SlotId = detail.SlotId,
            PatientId = detail.PatientId,
            PatientName = detail.PatientName,
            DoctorId = detail.DoctorId,
            DoctorName = detail.DoctorName,
            StartTimeUtc = detail.StartTimeUtc,
            EndTimeUtc = detail.EndTimeUtc,
            Status = detail.Status.ToString(),
            CreatedAtUtc = detail.CreatedAtUtc,
            CancelledAtUtc = detail.CancelledAtUtc
        };
    }
}
