using AuthService.DTOs;
using AuthService.Models;

namespace AuthService.Services
{
    public class AdminService : IAdminService
    {
        private readonly IUserService _userService;

        public AdminService(IUserService userService)
        {
            _userService = userService;
        }

        public Task<UserResponse> CreateDoctorAsync(
            RegisterRequest request,
            CancellationToken cancellationToken = default)
        {
            return _userService.CreateAsync(request, Role.Doctor, cancellationToken);
        }
    }
}
