using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PastryShopPos.Data;
using PastryShopPos.DTOs;

namespace PastryShopPos.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PastriesController(AppDbContext context) : ControllerBase
    {
        [HttpGet]
        public async Task<ActionResult<IEnumerable<PastryItemDto>>> GetAvailablePastries(
            [FromQuery] string? category = null,
            CancellationToken cancellationToken = default)
        {
            var query = context.PastryItems
                .AsNoTracking()
                .Where(p => p.StockQuantity > 0);

            if (!string.IsNullOrWhiteSpace(category) &&
                !category.Equals("All", StringComparison.OrdinalIgnoreCase))
            {
                query = query.Where(p => p.Category == category);
            }

            var items = await query
                .OrderBy(p => p.Category)
                .ThenBy(p => p.Name)
                .Select(p => new PastryItemDto(
                    p.Id,
                    p.Name,
                    p.Category,
                    p.Price,
                    p.StockQuantity,
                    p.ImageUrl))
                .ToListAsync(cancellationToken);

            return Ok(items);
        }
    }
}
