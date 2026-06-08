using backend.Data;
using backend.Models;
using Microsoft.EntityFrameworkCore;
using BCrypt.Net;

namespace backend.Services;

public class AuthService : IAuthService
{
    private const int MaxFailedAttempts = 5;
    private const int LockoutMinutes = 15;
    private const int OtpExpiryMinutes = 10;
    private const int MaxOtpAttempts = 3;
    private const int MaxPasswordHistory = 5;

    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public AuthService(AppDbContext db, IConfiguration config) { _db = db; _config = config; }

    public async Task<(bool success, string token, string role, string detail)> LoginAsync(string email, string password, string ipAddress, string userAgent)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null) { await WriteAuditAsync(email, ipAddress, userAgent, "LOGIN_FAIL", "FAILURE", "User not found"); return (false, string.Empty, string.Empty, "Invalid username or password."); }
        if (user.LockoutUntil.HasValue && user.LockoutUntil > DateTime.UtcNow) { var remaining = (int)(user.LockoutUntil.Value - DateTime.UtcNow).TotalSeconds; await WriteAuditAsync(email, ipAddress, userAgent, "LOCKOUT", "FAILURE", "Account locked"); return (false, string.Empty, string.Empty, $"LOCKED:{remaining}"); }
        if (!BCrypt.Net.BCrypt.Verify(password, user.PasswordHash)) { user.FailedAttempts++; if (user.FailedAttempts >= MaxFailedAttempts) { user.LockoutUntil = DateTime.UtcNow.AddMinutes(LockoutMinutes); await WriteAuditAsync(email, ipAddress, userAgent, "LOCKOUT", "FAILURE", $"Locked after {MaxFailedAttempts} attempts"); } else { await WriteAuditAsync(email, ipAddress, userAgent, "LOGIN_FAIL", "FAILURE", $"Attempt {user.FailedAttempts}"); } await _db.SaveChangesAsync(); return (false, string.Empty, string.Empty, "Invalid username or password."); }
        user.FailedAttempts = 0; user.LockoutUntil = null; await _db.SaveChangesAsync();
        var token = GenerateJwt(user); await WriteAuditAsync(email, ipAddress, userAgent, "LOGIN_SUCCESS", "SUCCESS"); return (true, token, user.Role, string.Empty);
    }

    public async Task<(bool success, string detail)> ForgotPasswordAsync(string email, string ipAddress, string userAgent)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null) return (true, "If that email is registered, you will receive an OTP.");
        var existing = await _db.OtpCodes.Where(o => o.Email == email && !o.IsUsed).ToListAsync();
        existing.ForEach(o => o.IsUsed = true);
        var code = new Random().Next(100000, 999999).ToString();
        _db.OtpCodes.Add(new OtpCode { Email = email, Code = BCrypt.Net.BCrypt.HashPassword(code), ExpiresAt = DateTime.UtcNow.AddMinutes(OtpExpiryMinutes) });
        await _db.SaveChangesAsync();
        await WriteAuditAsync(email, ipAddress, userAgent, "OTP_SENT", "SUCCESS", $"OTP: {code} (dev only)");
        return (true, "If that email is registered, you will receive an OTP.");
    }

    public async Task<(bool success, string detail)> VerifyOtpAsync(string email, string otp, string ipAddress, string userAgent)
    {
        var record = await _db.OtpCodes.Where(o => o.Email == email && !o.IsUsed && o.ExpiresAt > DateTime.UtcNow).OrderByDescending(o => o.CreatedAt).FirstOrDefaultAsync();
        if (record == null) { await WriteAuditAsync(email, ipAddress, userAgent, "OTP_FAIL", "FAILURE", "No valid OTP found"); return (false, "Invalid or expired OTP."); }
        if (record.Attempts >= MaxOtpAttempts) { await WriteAuditAsync(email, ipAddress, userAgent, "OTP_FAIL", "FAILURE", "Max attempts exceeded"); return (false, "Too many OTP attempts. Please request a new OTP."); }
        if (!BCrypt.Net.BCrypt.Verify(otp, record.Code)) { record.Attempts++; await _db.SaveChangesAsync(); await WriteAuditAsync(email, ipAddress, userAgent, "OTP_FAIL", "FAILURE", $"Wrong OTP attempt {record.Attempts}"); return (false, "Invalid OTP."); }
        record.Attempts++; await _db.SaveChangesAsync(); await WriteAuditAsync(email, ipAddress, userAgent, "OTP_VERIFIED", "SUCCESS"); return (true, "OTP verified.");
    }

    public async Task<(bool success, string detail)> ResetPasswordAsync(string email, string otp, string newPassword, string confirmPassword, string ipAddress, string userAgent)
    {
        if (newPassword != confirmPassword) return (false, "Passwords do not match.");
        if (!IsPasswordStrong(newPassword)) return (false, "Password does not meet complexity requirements.");
        var record = await _db.OtpCodes.Where(o => o.Email == email && !o.IsUsed && o.ExpiresAt > DateTime.UtcNow).OrderByDescending(o => o.CreatedAt).FirstOrDefaultAsync();
        if (record == null || !BCrypt.Net.BCrypt.Verify(otp, record.Code)) { await WriteAuditAsync(email, ipAddress, userAgent, "PASSWORD_RESET", "FAILURE", "Invalid OTP"); return (false, "Invalid or expired OTP."); }
        var user = await _db.Users.Include(u => u.PasswordHistories).FirstOrDefaultAsync(u => u.Email == email);
        if (user == null) return (false, "User not found.");
        var lastHashes = user.PasswordHistories.OrderByDescending(ph => ph.CreatedAt).Take(MaxPasswordHistory).Select(ph => ph.PasswordHash).ToList();
        if (lastHashes.Any(h => BCrypt.Net.BCrypt.Verify(newPassword, h))) { await WriteAuditAsync(email, ipAddress, userAgent, "PASSWORD_RESET", "FAILURE", "Reused password"); return (false, "Cannot reuse one of your last 5 passwords."); }
        _db.PasswordHistories.Add(new PasswordHistory { UserId = user.Id, PasswordHash = user.PasswordHash });
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword); user.FailedAttempts = 0; user.LockoutUntil = null; record.IsUsed = true;
        await _db.SaveChangesAsync(); await WriteAuditAsync(email, ipAddress, userAgent, "PASSWORD_RESET", "SUCCESS"); return (true, "Password reset successfully.");
    }

    public async Task<(bool success, string token, string detail)> RefreshTokenAsync(string existingToken)
    {
        try { var handler = new System.IdentityModel.Tokens.Jwt.JwtSecurityTokenHandler(); var jwt = handler.ReadJwtToken(existingToken); var email = jwt.Claims.FirstOrDefault(c => c.Type == "email")?.Value; if (email == null) return (false, string.Empty, "Invalid token."); var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email); if (user == null) return (false, string.Empty, "User not found."); return (true, GenerateJwt(user), string.Empty); } catch { return (false, string.Empty, "Invalid token."); }
    }

    public async Task LogoutAsync(string token, string username, string ipAddress, string userAgent)
    {
        await WriteAuditAsync(username, ipAddress, userAgent, "LOGOUT", "SUCCESS"); await Task.CompletedTask;
    }

    private string GenerateJwt(User user)
    {
        var key = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(_config["Jwt:Secret"] ?? "dev-secret-key-change-in-prod"));
        var creds = new Microsoft.IdentityModel.Tokens.SigningCredentials(key, Microsoft.IdentityModel.Tokens.SecurityAlgorithms.HmacSha256);
        var claims = new[] { new System.Security.Claims.Claim("sub", user.Id.ToString()), new System.Security.Claims.Claim("email", user.Email), new System.Security.Claims.Claim("role", user.Role) };
        var token = new System.IdentityModel.Tokens.Jwt.JwtSecurityToken(issuer: _config["Jwt:Issuer"] ?? "vms-api", audience: _config["Jwt:Audience"] ?? "vms-client", claims: claims, expires: DateTime.UtcNow.AddMinutes(30), signingCredentials: creds);
        return new System.IdentityModel.Tokens.Jwt.JwtSecurityTokenHandler().WriteToken(token);
    }

    private static bool IsPasswordStrong(string pwd) => pwd.Length >= 8 && pwd.Any(char.IsUpper) && pwd.Any(char.IsLower) && pwd.Any(char.IsDigit) && pwd.Any(c => !char.IsLetterOrDigit(c));

    private async Task WriteAuditAsync(string username, string ip, string ua, string eventType, string result, string? notes = null)
    {
        _db.AuditLogs.Add(new AuditLog { Username = username, IpAddress = ip, UserAgent = ua, EventType = eventType, Result = result, Notes = notes, Timestamp = DateTime.UtcNow });
        await _db.SaveChangesAsync();
    }
}
