using System.Text.Json;
using DocFlowApi.DTOs;
using OllamaSharp;
using OllamaSharp.Models;

public class DocumentAiService
{
    private readonly IOllamaApiClient _ollama;
    private readonly string _model = "phi3.5"; 

    public DocumentAiService(IOllamaApiClient ollama) => _ollama = ollama;

    public async Task<DocumentAiExtractionDto?> ExtractDataAsync(string text)
    {
        // Чітко описуємо схему та забороняємо вигадувати назви полів
        var systemPrompt = @"Ти — аналітик даних. Твоє завдання: перетворити текст документа на JSON.
        Використовуй ТІЛЬКИ ці ключі:
        - ""Title"": назва документа (string)
        - ""Company"": наша компанія (string)
        - ""Counterparty"": контрагент (string)
        - ""Amount"": сума числом (number, без валюти, наприклад: 89450.00)
        - ""Payment"": умови оплати (string)

        Правила:
        1. Якщо сума містить 'грн', 'UAH' або інше — ігноруй текст, залиш тільки число.
        2. НЕ додавай коментарів.
        3. Якщо поле невідоме — пиши ""Невідомо"".";

        var request = new GenerateRequest 
        { 
            Model = _model, 
            Prompt = $"{systemPrompt}\n\nТекст документа для аналізу:\n{text}",
            Stream = true,
            // ВКЛЮЧАЄМО JSON MODE: змушує модель видавати валідний JSON
            Format = "json" 
        };

        string fullResponse = "";
        
        try 
        {
            await foreach (var stream in _ollama.GenerateAsync(request))
            {
                fullResponse += stream.Response;
            }

            if (string.IsNullOrWhiteSpace(fullResponse)) return null;

            // Іноді моделі додають ```json ... ```, чистимо це
            var cleanJson = fullResponse
                .Replace("```json", "")
                .Replace("```", "")
                .Trim();

            var startIndex = cleanJson.IndexOf('{');
            var endIndex = cleanJson.LastIndexOf('}');

            if (startIndex == -1 || endIndex == -1) return null;

            var jsonString = cleanJson.Substring(startIndex, endIndex - startIndex + 1);
            
            // Використовуємо PropertyNameCaseInsensitive для надійності
            return JsonSerializer.Deserialize<DocumentAiExtractionDto>(jsonString, 
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        }
        catch (Exception ex)
        {
            // Якщо десеріалізація все одно впала — виведемо JSON в консоль для діагностики
            Console.WriteLine($"Raw AI JSON Error: {fullResponse}");
            return null; 
        }
    }
}