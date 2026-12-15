package com.bookgrid.controller;

import com.bookgrid.model.Book;
import com.bookgrid.model.Review;
import com.bookgrid.service.BookService;
import com.bookgrid.service.ReviewService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/books")
@CrossOrigin(origins = {"https://book-grid.vercel.app", "http://localhost:5173", "http://127.0.0.1:5173"})
public class BookController {

    private final BookService bookService;
    private final ReviewService reviewService;

    public BookController(BookService bookService, ReviewService reviewService) {
        this.bookService = bookService;
        this.reviewService = reviewService;
    }

    @GetMapping
    public List<Book> getAllBooks() {
        return bookService.getAllBooks();
    }

    @PostMapping
    public Book addBook(@RequestBody Book book) {
        return bookService.addBook(book);
    }

    @PutMapping("/{id}")
    public Book updateBook(@PathVariable Long id, @RequestBody Book book) {
        return bookService.updateBook(id, book);
    }

    @PutMapping("/{id}/purchase")
    public Book purchaseBook(@PathVariable Long id, @RequestParam int quantity) {
        return bookService.purchaseBook(id, quantity);
    }

    @DeleteMapping("/{id}")
    public void deleteBook(@PathVariable Long id) {
        bookService.deleteBook(id);
    }

    @GetMapping("/{id}/reviews")
    public List<Review> getBookReviews(@PathVariable Long id) {
        return reviewService.getReviewsForBook(id);
    }

    @PostMapping("/{id}/reviews")
    public Review addBookReview(@PathVariable Long id, @RequestBody Review review) {
        return reviewService.addReview(id, review);
    }
}
