namespace DocFlowApi.Models;

public class Role
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty; // Администратор, Менеджер и т.д.
    
    // У роли есть список разрешений (прав)
    public List<Permission> Permissions { get; set; } = new();
}