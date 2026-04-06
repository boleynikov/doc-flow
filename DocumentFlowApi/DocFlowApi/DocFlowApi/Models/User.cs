namespace DocFlowApi.Models;

public class User
{
    public Guid Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    
    // Один пользователь может иметь несколько ролей
    public List<Role> Roles { get; set; } = new();
}