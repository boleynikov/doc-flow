using DocFlowApi.DTOs;
using DocFlowApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace DocFlowApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        var user = await _authService.RegisterAsync(dto.Username, dto.Password);
        if (user == null) return BadRequest("Username already exists");
        return Ok("User registered successfully");
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var token = await _authService.LoginAsync(dto.Username, dto.Password);
        if (token == null) return Unauthorized("Invalid credentials");
        return Ok(new AuthResponseDto(token, dto.Username));
    }
}