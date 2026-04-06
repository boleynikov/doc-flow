using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DocFlowApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DocumentsController : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = "CanViewDocs")] // Только те, у кого в токене есть "docs.read"
    public IActionResult GetDocuments()
    {
        return Ok(new[] { "Контракт #1", "Приказ #5" });
    }

    [HttpPost]
    [Authorize(Policy = "CanEditDocs")] // Только для "docs.edit"
    public IActionResult CreateDocument([FromBody] string name)
    {
        return Ok($"Документ '{name}' создан");
    }
}