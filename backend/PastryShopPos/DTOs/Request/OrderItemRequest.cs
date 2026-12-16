using System.ComponentModel.DataAnnotations;

namespace PastryShopPos.DTOs.Request
{
    public record OrderItemRequest(
      [Required] int PastryItemId,
      [Range(1, 100, ErrorMessage = "Quantity must be between 1 and 100.")]
    int Quantity
  );
}
