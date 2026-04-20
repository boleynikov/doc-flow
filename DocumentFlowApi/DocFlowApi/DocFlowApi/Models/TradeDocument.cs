using System.ComponentModel.DataAnnotations;

namespace DocFlowApi.Models;

public class TradeDocument
{
    [Key]
    public Guid Id { get; set; }
    
    [Required]
    public string Title { get; set; } = string.Empty;
    
    public string Company { get; set; } = string.Empty;
    
    public string Counterparty { get; set; } = string.Empty;
    
    public decimal Amount { get; set; }
    
    public string PaymentDetails { get; set; } = string.Empty;
    
    public string Status { get; set; } = "Новий";
    
    public string FileName { get; set; } = string.Empty;
    
    public string FilePath { get; set; } = string.Empty;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}