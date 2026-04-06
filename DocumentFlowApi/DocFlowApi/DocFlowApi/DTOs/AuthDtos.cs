namespace DocFlowApi.DTOs;

public record RegisterDto(string Username, string Password);
public record LoginDto(string Username, string Password);
public record AuthResponseDto(string Token, string Username);
public record AdminCreateUserDto(string Username, string Password, List<string> RoleNames);
public record UpdateUserRolesDto(string Username, List<string> NewRoleNames);