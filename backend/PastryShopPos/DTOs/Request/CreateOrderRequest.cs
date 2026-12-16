using System.ComponentModel.DataAnnotations;

namespace PastryShopPos.DTOs.Request
{
    public record CreateOrderRequest(
     [Required, MinLength(1, ErrorMessage = "Order must contain at least one item.")]
    List<OrderItemRequest> Items
 );
}
