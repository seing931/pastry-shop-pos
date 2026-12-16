using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PastryShopPos.Data;
using PastryShopPos.DTOs;
using PastryShopPos.DTOs.Request;
using PastryShopPos.DTOs.Response;
using PastryShopPos.Entities;

namespace PastryShopPos.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController(AppDbContext context) : ControllerBase
    {
        private const decimal SstRate = 0.06m; // 6% SST

        [HttpPost]
        public async Task<ActionResult<OrderReceiptResponse>> CreateOrder(
            [FromBody] CreateOrderRequest request,
            CancellationToken cancellationToken = default)
        {
            // Consolidate duplicate PastryItemIds in the incoming payload
            var requestedItems = request.Items
                .GroupBy(i => i.PastryItemId)
                .Select(g => new { PastryItemId = g.Key, Quantity = g.Sum(x => x.Quantity) })
                .ToList();

            var itemIds = requestedItems.Select(i => i.PastryItemId).ToList();

            await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                var pastries = await context.PastryItems
                    .Where(p => itemIds.Contains(p.Id))
                    .ToDictionaryAsync(p => p.Id, cancellationToken);

                decimal subTotal = 0m;
                var orderDetails = new List<OrderDetail>();
                var receiptItems = new List<OrderReceiptItemDto>();

                foreach (var reqItem in requestedItems)
                {
                    if (!pastries.TryGetValue(reqItem.PastryItemId, out var pastry))
                    {
                        return NotFound(new { message = $"Pastry item ID {reqItem.PastryItemId} not found." });
                    }

                    if (pastry.StockQuantity < reqItem.Quantity)
                    {
                        return BadRequest(new
                        {
                            message = $"Insufficient stock for '{pastry.Name}'. Available: {pastry.StockQuantity}, Requested: {reqItem.Quantity}."
                        });
                    }

                    // Deduct stock
                    pastry.StockQuantity -= reqItem.Quantity;

                    var lineTotal = Math.Round(pastry.Price * reqItem.Quantity, 2, MidpointRounding.AwayFromZero);
                    subTotal += lineTotal;

                    orderDetails.Add(new OrderDetail
                    {
                        PastryItemId = pastry.Id,
                        Quantity = reqItem.Quantity,
                        UnitPrice = pastry.Price,
                        LineTotal = lineTotal
                    });

                    receiptItems.Add(new OrderReceiptItemDto(
                        pastry.Id,
                        pastry.Name,
                        reqItem.Quantity,
                        pastry.Price,
                        lineTotal
                    ));
                }

                var taxAmount = Math.Round(subTotal * SstRate, 2, MidpointRounding.AwayFromZero);
                var grandTotal = subTotal + taxAmount;

                var order = new Order
                {
                    OrderNumber = $"ORD-{DateTime.UtcNow:yyyyMMdd}-{Random.Shared.Next(1000, 9999)}",
                    OrderDate = DateTime.UtcNow,
                    SubTotal = subTotal,
                    TaxAmount = taxAmount,
                    GrandTotal = grandTotal,
                    OrderDetails = orderDetails
                };

                context.Orders.Add(order);
                await context.SaveChangesAsync(cancellationToken);
                await transaction.CommitAsync(cancellationToken);

                var response = new OrderReceiptResponse(
                    order.Id,
                    order.OrderNumber,
                    order.OrderDate,
                    order.SubTotal,
                    order.TaxAmount,
                    order.GrandTotal,
                    receiptItems
                );

                return CreatedAtAction(nameof(CreateOrder), new { id = order.Id }, response);
            }
            catch
            {
                await transaction.RollbackAsync(cancellationToken);
                throw;
            }
        }
    }
}
