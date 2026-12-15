package com.bookgrid.service;

import com.bookgrid.model.Review;
import com.bookgrid.repository.BookRepository;
import com.bookgrid.repository.ReviewRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookRepository bookRepository;

    public ReviewService(ReviewRepository reviewRepository, BookRepository bookRepository) {
        this.reviewRepository = reviewRepository;
        this.bookRepository = bookRepository;
    }

    public List<Review> getReviewsForBook(Long bookId) {
        return reviewRepository.findByBookIdOrderByCreatedAtDesc(bookId);
    }

    public Review addReview(Long bookId, Review incoming) {
        if (bookId == null || !bookRepository.existsById(bookId)) {
            throw new RuntimeException("Book not found with id: " + bookId);
        }

        String name = incoming.getReviewerName() == null ? "" : incoming.getReviewerName().trim();
        String comment = incoming.getComment() == null ? "" : incoming.getComment().trim();
        Integer rating = incoming.getRating();

        if (name.isEmpty()) {
            throw new IllegalArgumentException("Reviewer name is required.");
        }
        if (rating == null || rating < 1 || rating > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5.");
        }
        if (comment.isEmpty()) {
            throw new IllegalArgumentException("Review comment is required.");
        }

        Review review = new Review(null, bookId, name, rating, comment, LocalDateTime.now());
        return reviewRepository.save(review);
    }
}
