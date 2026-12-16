namespace PastryShopPos.DTOs
{
    public record PastryItemDto(
    int Id,
    string Name,
    string Category,
    decimal Price,
    int StockQuantity,
    string? ImageUrl
);
}
