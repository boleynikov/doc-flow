using DocFlowApi.Data;
using DocFlowApi.DTOs;
using DocFlowApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DocFlowApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "AdminOnly")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _context;

    public AdminController(AppDbContext context)
    {
        _context = context;
    }

    // 1. Створення користувача
    [HttpPost("create-user")]
    public async Task<IActionResult> CreateUser(AdminCreateUserDto dto)
    {
        if (await _context.Users.AnyAsync(u => u.Username == dto.Username))
            return BadRequest("Користувач вже існує");

        var roles = await _context.Roles
            .Where(r => dto.RoleNames.Contains(r.Name))
            .ToListAsync();

        var user = new User
        {
            Id = Guid.NewGuid(),
            Username = dto.Username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Roles = roles
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        return Ok($"Користувач {dto.Username} успішно створений");
    }

    // 2. Оновлення ролей
    [HttpPut("update-roles")]
    public async Task<IActionResult> UpdateRoles(UpdateUserRolesDto dto)
    {
        var user = await _context.Users
            .Include(u => u.Roles)
            .FirstOrDefaultAsync(u => u.Username == dto.Username);

        if (user == null) return NotFound("Користувач не знайдений");

        var newRoles = await _context.Roles
            .Where(r => dto.NewRoleNames.Contains(r.Name))
            .ToListAsync();

        user.Roles = newRoles;

        await _context.SaveChangesAsync();
        return Ok($"Ролі користувача {dto.Username} оновлені");
    }

    // 3. Список всіх користувачів
    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _context.Users
            .Include(u => u.Roles)
            .Select(u => new {
                u.Username,
                Roles = u.Roles.Select(r => r.Name)
            })
            .ToListAsync();
        return Ok(users);
    }

    // 4. Видалення користувача
    [HttpDelete("delete-user/{username}")]
    public async Task<IActionResult> DeleteUser(string username)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        
        if (user == null) 
            return NotFound("Користувач не знайдений");

        // Захист від самовидалення
        if (User.Identity?.Name == username)
            return BadRequest("Ви не можете видалити власного користувача");

        _context.Users.Remove(user);
        await _context.SaveChangesAsync();

        return Ok($"Користувач {username} успішно видалений");
    }
}