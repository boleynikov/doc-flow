using DocFlowApi.Data;
using DocFlowApi.DTOs;
using DocFlowApi.Models;
using DocFlowApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DocFlowApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DocumentsController : ControllerBase
{
    private readonly IFileParserService _parser;
    private readonly DocumentAiService _aiService;
    private readonly IFileStorageService _storage; // Додано сервіс сховища
    private readonly AppDbContext _context;

    public DocumentsController(
        IFileParserService parser, 
        DocumentAiService aiService, 
        IFileStorageService storage, 
        AppDbContext context)
    {
        _parser = parser;
        _aiService = aiService;
        _storage = storage;
        _context = context;
    }

    // 1. Завантаження та інтелектуальний аналіз
    [HttpPost("upload-and-analyze")]
    [Authorize(Policy = "CanEditDocs")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> Upload([FromForm]FileUploadRequest request)
    {
        var file = request.File; // Отримуємо файл з DTO
        if (file == null || file.Length == 0) return BadRequest("Файл не вибрано");

        try 
        {
            // Крок А: Фізичне збереження на диск
            var physicalPath = await _storage.SaveFileAsync(file);

            // Крок Б: Витягування тексту для AI
            var text = await _parser.ExtractTextAsync(file);
            
            // Крок В: AI Аналіз через Ollama
            var aiData = await _aiService.ExtractDataAsync(text);

            // Крок Г: Створення запису в БД з повною інформацією
            var doc = new TradeDocument
            {
                Id = Guid.NewGuid(),
                Title = aiData?.Title ?? Path.GetFileNameWithoutExtension(file.FileName),
                Company = aiData?.Company ?? "Не визначено",
                Counterparty = aiData?.Counterparty ?? "Не визначено",
                Amount = aiData?.Amount ?? 0,
                PaymentDetails = aiData?.Payment ?? "Не визначено",
                FileName = file.FileName,
                FilePath = physicalPath, // Зберігаємо шлях для доступу до файлу
                Status = "Оброблено AI"
            };

            _context.TradeDocuments.Add(doc);
            await _context.SaveChangesAsync();

            return Ok(doc);
        }
        catch (Exception ex)
        {
            // У разі помилки ми не залишаємо сміття, але тут можна додати логування
            return StatusCode(500, $"Помилка при обробці документа: {ex.Message}");
        }
    }

    // 2. Отримання списку всіх документів
    [HttpGet]
    [Authorize(Policy = "CanViewDocs")]
    public async Task<IActionResult> GetDocuments() 
        => Ok(await _context.TradeDocuments
            .OrderByDescending(d => d.CreatedAt)
            .ToListAsync());

    // 3. Завантаження фізичного файлу
    [HttpGet("download/{id}")]
    [Authorize(Policy = "CanViewDocs")]
    public async Task<IActionResult> DownloadDocument(Guid id)
    {
        var doc = await _context.TradeDocuments.FindAsync(id);
        if (doc == null || !System.IO.File.Exists(doc.FilePath))
            return NotFound("Файл не знайдено на сервері");

        var fileBytes = await System.IO.File.ReadAllBytesAsync(doc.FilePath);
        return File(fileBytes, "application/octet-stream", doc.FileName);
    }

    // 4. Видалення документа (БД + Диск)
    [HttpDelete("{id}")]
    [Authorize(Policy = "CanEditDocs")]
    public async Task<IActionResult> DeleteDocument(Guid id)
    {
        var doc = await _context.TradeDocuments.FindAsync(id);
        if (doc == null) return NotFound();

        // Видаляємо файл з диска
        _storage.DeleteFile(doc.FilePath);

        // Видаляємо запис з бази
        _context.TradeDocuments.Remove(doc);
        await _context.SaveChangesAsync();

        return Ok($"Документ {doc.Title} видалено");
    }
    
    [HttpPost]
    [Authorize(Policy = "CanEditDocs")]
    public async Task<IActionResult> CreateDocument([FromBody] DocumentUpdateDto dto)
    {
        var doc = new TradeDocument
        {
            Id = Guid.NewGuid(),
            Title = dto.Title,
            Company = dto.Company,
            Counterparty = dto.Counterparty,
            Amount = dto.Amount,
            PaymentDetails = dto.PaymentDetails,
            Status = dto.Status,
            CreatedAt = DateTime.UtcNow
        };

        _context.TradeDocuments.Add(doc);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetDocuments), new { id = doc.Id }, doc);
    }

    // 6. Оновлення існуючого документа
    [HttpPut("{id}")]
    [Authorize(Policy = "CanEditDocs")]
    public async Task<IActionResult> UpdateDocument(Guid id, [FromBody] DocumentUpdateDto dto)
    {
        var doc = await _context.TradeDocuments.FindAsync(id);
        if (doc == null) return NotFound();

        // Оновлюємо тільки дозволені поля
        doc.Title = dto.Title;
        doc.Company = dto.Company;
        doc.Counterparty = dto.Counterparty;
        doc.Amount = dto.Amount;
        doc.PaymentDetails = dto.PaymentDetails;
        doc.Status = dto.Status;

        try
        {
            await _context.SaveChangesAsync();
            return Ok(doc);
        }
        catch (DbUpdateConcurrencyException)
        {
            return StatusCode(500, "Помилка при оновленні даних у базі");
        }
    }
}