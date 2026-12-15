package com.bookgrid.controller;

import com.bookgrid.model.PlaceOrderRequest;
import com.bookgrid.model.CustomerOrder;
import com.bookgrid.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {"https://book-grid.vercel.app", "http://localhost:5173", "http://127.0.0.1:5173"})
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<CustomerOrder> getAllOrders(@RequestParam(required = false) String email) {
        return orderService.getOrders(email);
    }

    @PostMapping
    public CustomerOrder placeOrder(@RequestBody PlaceOrderRequest request) {
        return orderService.placeOrder(request);
    }

    @ExceptionHandler({IllegalArgumentException.class, IllegalStateException.class})
    public ResponseEntity<String> handleValidationError(RuntimeException ex) {
        return ResponseEntity.badRequest().body(ex.getMessage());
    }
}
