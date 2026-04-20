namespace DocFlowApi.Services;

using UglyToad.PdfPig;
using DocumentFormat.OpenXml.Packaging;

public interface IFileParserService { Task<string> ExtractTextAsync(IFormFile file); }

public class FileParserService : IFileParserService
{
    public async Task<string> ExtractTextAsync(IFormFile file)
    {
        var extension = Path.GetExtension(file.FileName).ToLower();
        using var stream = file.OpenReadStream();

        if (extension == ".pdf")
        {
            using var pdf = PdfDocument.Open(stream);
            return string.Join(" ", pdf.GetPages().Select(p => p.Text));
        }
        if (extension == ".docx")
        {
            using var doc = WordprocessingDocument.Open(stream, false);
            return doc.MainDocumentPart?.Document.Body?.InnerText ?? "";
        }
        return string.Empty;
    }
}