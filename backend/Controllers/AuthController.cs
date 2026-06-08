using backend.Models;
using backend.Services;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;
    public AuthController(IAuthService auth) => _auth = auth;
    private string IpAddress => HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    private string UserAgent => Request.Headers.UserAgent.ToString();

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        var (success, token, role, detail) = await _auth.LoginAsync(req.Email, req.Password, IpAddress, UserAgent);
        if (!success) { if (detail.StartsWith("LOCKED:")) { var seconds = int.Parse(detail.Split(':')[1]); return StatusCode(423, new { detail = $"Account locked due to too many failed attempts. Try again in {seconds / 60}:{(seconds % 60):D2}." }); } return Unauthorized(new { detail }); }
        Response.Cookies.Append("auth-token", token, new CookieOptions { HttpOnly = true, Secure = true, SameSite = SameSiteMode.Strict, Expires = DateTimeOffset.UtcNow.AddMinutes(30) });
        return Ok(new { token, role });
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest req)
    { var (_, detail) = await _auth.ForgotPasswordAsync(req.Email, IpAddress, UserAgent); return Ok(new { detail }); }

    [HttpPost("verify-otp")]
    public async Task<IActionResult> VerifyOtp([FromBody] VerifyOtpRequest req)
    { var (success, detail) = await _auth.VerifyOtpAsync(req.Email, req.Otp, IpAddress, UserAgent); if (!success) return BadRequest(new { detail }); return Ok(new { detail }); }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest req)
    { var (success, detail) = await _auth.ResetPasswordAsync(req.Email, req.Otp, req.NewPassword, req.ConfirmPassword, IpAddress, UserAgent); if (!success) return BadRequest(new { detail }); return Ok(new { detail }); }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh()
    { var existingToken = Request.Cookies["auth-token"] ?? string.Empty; var (success, token, detail) = await _auth.RefreshTokenAsync(existingToken); if (!success) return Unauthorized(new { detail }); Response.Cookies.Append("auth-token", token, new CookieOptions { HttpOnly = true, Secure = true, SameSite = SameSiteMode.Strict, Expires = DateTimeOffset.UtcNow.AddMinutes(30) }); return Ok(new { token }); }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    { var token = Request.Cookies["auth-token"] ?? string.Empty; var username = User.FindFirst("email")?.Value ?? "unknown"; await _auth.LogoutAsync(token, username, IpAddress, UserAgent); Response.Cookies.Delete("auth-token"); return Ok(new { detail = "Logged out successfully." }); }
}

public record LoginRequest(string Email, string Password);
