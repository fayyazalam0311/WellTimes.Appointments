using AuthService.DTOs;
using AuthService.Exceptions;
using AuthService.Models;
using AuthService.Repositories;
using AuthService.Security;

namespace AuthService.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepository;
        private readonly IPasswordHasher _passwordHasher;

        public UserService(IUserRepository userRepository, IPasswordHasher passwordHasher)
        {
            _userRepository = userRepository;
            _passwordHasher = passwordHasher;
        }

        // CREATE
        public async Task<UserResponse> CreateAsync(
            RegisterRequest request,
            string role,
            CancellationToken cancellationToken = default)
        {
            EnsureValidRole(role);

            var email = request.Email.Trim().ToLowerInvariant();

            if (await _userRepository.GetByEmailAsync(email, cancellationToken) is not null)
            {
                throw new EmailAlreadyExistsException(email);
            }

            var user = new User
            {
                FullName = request.FullName.Trim(),
                Email = email,
                PasswordHash = _passwordHasher.Hash(request.Password),
                Role = role,
            };

            await _userRepository.AddAsync(user, cancellationToken);

            return ToResponse(user);
        }

        // READ
        public async Task<List<UserResponse>> GetAllAsync(
            string? role = null,
            CancellationToken cancellationToken = default)
        {
            if (!string.IsNullOrWhiteSpace(role))
            {
                EnsureValidRole(role);
            }

            var users = await _userRepository.GetAllAsync(
                string.IsNullOrWhiteSpace(role) ? null : role,
                cancellationToken);

            return users.Select(ToResponse).ToList();
        }

        public async Task<UserResponse> GetByIdAsync(
            Guid id,
            CancellationToken cancellationToken = default)
        {
            var user = await _userRepository.GetByIdAsync(id, cancellationToken)
                ?? throw new UserNotFoundException();

            return ToResponse(user);
        }

        // UPDATE
        public async Task<UserResponse> UpdateAsync(
            Guid id,
            UpdateUserRequest request,
            CancellationToken cancellationToken = default)
        {
            EnsureValidRole(request.Role);

            var email = request.Email.Trim().ToLowerInvariant();
            string? passwordHash = null;

            if (!string.IsNullOrWhiteSpace(request.Password))
            {
                passwordHash = _passwordHasher.Hash(request.Password);
            }

            var result = await _userRepository.UpdateAsync(
                id,
                request.FullName.Trim(),
                email,
                passwordHash,
                request.Role,
                cancellationToken);

            switch (result)
            {
                case UserWriteResult.Succeeded:
                    break;
                case UserWriteResult.NotFound:
                    throw new UserNotFoundException();
                case UserWriteResult.DuplicateEmail:
                    throw new EmailAlreadyExistsException(email);
                default:
                    throw new InvalidOperationException($"Unexpected user update result: {result}.");
            }

            return await GetByIdAsync(id, cancellationToken);
        }

        // DELETE
        public async Task DeleteAsync(
            Guid id,
            CancellationToken cancellationToken = default)
        {
            var result = await _userRepository.DeleteAsync(id, cancellationToken);

            switch (result)
            {
                case UserWriteResult.Succeeded:
                    return;
                case UserWriteResult.NotFound:
                    throw new UserNotFoundException();
                case UserWriteResult.InUse:
                    throw new UserInUseException();
                default:
                    throw new InvalidOperationException($"Unexpected user delete result: {result}.");
            }
        }

        private static void EnsureValidRole(string role)
        {
            if (role is not (Role.Admin or Role.Doctor or Role.Patient))
            {
                throw new InvalidRequestException("Role must be Admin, Doctor, or Patient.");
            }
        }

        private static UserResponse ToResponse(User user) => new()
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Role = user.Role,
        };
    }
}
