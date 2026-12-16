namespace PastryShopPos.DTOs.Response
{
    public record OrderReceiptResponse(
      int OrderId,
      string OrderNumber,
      DateTime OrderDate,
      decimal SubTotal,
      decimal TaxAmount,
      decimal GrandTotal,
      List<OrderReceiptItemDto> Items
  );
}
