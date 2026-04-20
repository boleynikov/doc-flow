namespace DocFlowApi.DTOs;

public class FileUploadRequest
{
    public IFormFile File { get; set; } = null!;
}