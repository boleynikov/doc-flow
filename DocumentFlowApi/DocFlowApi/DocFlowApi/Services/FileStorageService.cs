namespace DocFlowApi.Services;

public interface IFileStorageService
{
    Task<string> SaveFileAsync(IFormFile file);
    void DeleteFile(string filePath);
}

public class FileStorageService : IFileStorageService
{
    private readonly string _storagePath;

    public FileStorageService(IWebHostEnvironment env)
    {
        // Створюємо папку "Uploads" у корені проекту (не в wwwroot для безпеки)
        _storagePath = Path.Combine(env.ContentRootPath, "Storage", "Documents");
        
        if (!Directory.Exists(_storagePath))
        {
            Directory.CreateDirectory(_storagePath);
        }
    }

    public async Task<string> SaveFileAsync(IFormFile file)
    {
        // Генеруємо унікальне ім'я файлу, щоб уникнути колізій
        var trustedFileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
        var filePath = Path.Combine(_storagePath, trustedFileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        return filePath; // Повертаємо повний шлях для збереження в БД
    }

    public void DeleteFile(string filePath)
    {
        if (File.Exists(filePath))
        {
            File.Delete(filePath);
        }
    }
}