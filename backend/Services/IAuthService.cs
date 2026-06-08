using backend.Data;
using backend.Models;

namespace backend.Services;

public interface IAuthService
{
    Task<(bool success, string token, string role, string detail)> LoginAsync(string email, string password, string ipAddress, string userAgent);
    Task<(bool success, string detail)> ForgotPasswordAsync(string email, string ipAddress, string userAgent);
    Task<(bool success, string detail)> VerifyOtpAsync(string email, string otp, string ipAddress, string userAgent);
    Task<(bool success, string detail)> ResetPasswordAsync(string email, string otp, string newPassword, string confirmPassword, string ipAddress, string userAgent);
    Task<(bool success, string token, string detail)> RefreshTokenAsync(string existingToken);
    Task LogoutAsync(string token, string username, string ipAddress, string userAgent);
}
