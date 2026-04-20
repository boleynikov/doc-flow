namespace DocFlowApi.DTOs;

public class DocumentUpdateDto
{
    public string Title { get; set; } = string.Empty;
    public string Company { get; set; } = string.Empty;
    public string Counterparty { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string PaymentDetails { get; set; } = string.Empty;
    public string Status { get; set; } = "Створено";
}