namespace DocFlowApi.DTOs;

public class DocumentAiExtractionDto
{
    public string Title { get; set; } = "";
    public string Company { get; set; } = "";
    public string Counterparty { get; set; } = "";
    public decimal Amount { get; set; }
    public string Payment { get; set; } = "";
}