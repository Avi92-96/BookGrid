package com.bookgrid.model;

import java.util.List;

public record PlaceOrderRequest(
        String customerName,
        String phone,
        String email,
        String shippingAddress,
        String paymentMethod,
        List<OrderItemRequest> items
) {
    public record OrderItemRequest(Long bookId, String format, Integer quantity) {
    }
}
