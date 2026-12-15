package com.bookgrid.service;

import com.bookgrid.model.PlaceOrderRequest;
import com.bookgrid.model.Book;
import com.bookgrid.model.CustomerOrder;
import com.bookgrid.repository.BookRepository;
import com.bookgrid.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final BookRepository bookRepository;

    public OrderService(OrderRepository orderRepository, BookRepository bookRepository) {
        this.orderRepository = orderRepository;
        this.bookRepository = bookRepository;
    }

    public List<CustomerOrder> getOrders(String email) {
        String trimmed = trimToEmpty(email);
        if (!trimmed.isEmpty()) {
            return orderRepository.findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(trimmed);
        }
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public CustomerOrder placeOrder(PlaceOrderRequest request) {
        if (request == null || request.items() == null || request.items().isEmpty()) {
            throw new IllegalArgumentException("Order must contain at least one item.");
        }

        String customerName = trimToEmpty(request.customerName());
        if (customerName.isEmpty()) {
            throw new IllegalArgumentException("Full name is required.");
        }

        String paymentMethod = trimToEmpty(request.paymentMethod()).toUpperCase(Locale.ROOT);
        if (!List.of("UPI", "CARD", "COD").contains(paymentMethod)) {
            throw new IllegalArgumentException("Unsupported payment method.");
        }

        boolean hasPaperback = request.items().stream()
                .anyMatch(item -> !"EBOOK".equalsIgnoreCase(trimToEmpty(item.format())));

        if (!hasPaperback && "COD".equals(paymentMethod)) {
            throw new IllegalArgumentException("Cash on Delivery is only available for paperback orders.");
        }

        String phone = trimToEmpty(request.phone());
        String customerEmail = trimToEmpty(request.email()).toLowerCase(Locale.ROOT);
        String shippingAddress = trimToEmpty(request.shippingAddress());
        if (hasPaperback) {
            if (!phone.matches("\\d{10}")) {
                throw new IllegalArgumentException("Please enter a valid 10-digit phone number.");
            }
            if (shippingAddress.isEmpty()) {
                throw new IllegalArgumentException("Shipping address is required for paperback orders.");
            }
        } else {
            shippingAddress = "Digital Delivery";
            phone = "";
        }

        double totalAmount = 0.0;
        List<String> jsonEntries = new ArrayList<>();

        for (PlaceOrderRequest.OrderItemRequest item : request.items()) {
            if (item.bookId() == null || item.quantity() == null || item.quantity() <= 0) {
                throw new IllegalArgumentException("Each order item requires a valid book and quantity.");
            }

            Book book = bookRepository.findById(item.bookId())
                    .orElseThrow(() -> new IllegalArgumentException("Book not found with id: " + item.bookId()));

            String format = "EBOOK".equalsIgnoreCase(trimToEmpty(item.format())) ? "EBOOK" : "PAPERBACK";
            double unitPrice;

            if ("PAPERBACK".equals(format)) {
                if (book.getStock() < item.quantity()) {
                    throw new IllegalStateException("Not enough stock for: " + book.getTitle());
                }
                book.setStock(book.getStock() - item.quantity());
                bookRepository.save(book);
                unitPrice = book.getPrice();
            } else {
                if (!Boolean.TRUE.equals(book.getEbookAvailable())) {
                    throw new IllegalStateException("E-Book is unavailable for: " + book.getTitle());
                }
                unitPrice = book.getEbookPrice() != null && book.getEbookPrice() > 0
                        ? book.getEbookPrice()
                        : (double) Math.round(book.getPrice() * 0.6);
            }

            totalAmount += unitPrice * item.quantity();
            jsonEntries.add(formatJsonItem(book.getTitle(), format, item.quantity(), unitPrice));
        }

        String itemsJson = "[" + String.join(",", jsonEntries) + "]";
        CustomerOrder order = new CustomerOrder(
                null,
                generateOrderNumber(),
                customerName,
                customerEmail.isEmpty() ? null : customerEmail,
                phone.isEmpty() ? null : phone,
                shippingAddress,
                paymentMethod,
                itemsJson,
                totalAmount,
                LocalDateTime.now()
        );
        return orderRepository.save(order);
    }

    private String generateOrderNumber() {
        String candidate;
        do {
            int code = ThreadLocalRandom.current().nextInt(10000, 99999);
            candidate = "BG-" + code;
        } while (orderRepository.existsByOrderNumber(candidate));
        return candidate;
    }

    private static String formatJsonItem(String title, String format, int quantity, double price) {
        String escapedTitle = title.replace("\\", "\\\\").replace("\"", "\\\"");
        return String.format(
                Locale.ROOT,
                "{\"title\":\"%s\",\"format\":\"%s\",\"quantity\":%d,\"price\":%.2f}",
                escapedTitle, format, quantity, price
        );
    }

    private static String trimToEmpty(String value) {
        return value == null ? "" : value.trim();
    }
}
