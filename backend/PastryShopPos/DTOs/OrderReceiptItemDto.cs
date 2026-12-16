namespace PastryShopPos.DTOs
{
    public record OrderReceiptItemDto(
     int PastryItemId,
     string Name,
     int Quantity,
     decimal UnitPrice,
     decimal LineTotal
 );
}
