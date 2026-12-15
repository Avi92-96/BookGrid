package com.bookgrid.service;

import com.bookgrid.model.Book;
import com.bookgrid.repository.BookRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BookService {

    private final BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    public Book addBook(Book book) {
        return bookRepository.save(book);
    }

    public Book updateBook(Long id, Book updatedBook) {
        Book existing = bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found with id: " + id));
        existing.setTitle(updatedBook.getTitle());
        existing.setAuthor(updatedBook.getAuthor());
        existing.setCategory(updatedBook.getCategory());
        existing.setPrice(updatedBook.getPrice());
        existing.setStock(updatedBook.getStock());
        existing.setCoverImageUrl(updatedBook.getCoverImageUrl());
        existing.setPageCount(updatedBook.getPageCount());
        existing.setDescription(updatedBook.getDescription());
        existing.setEbookAvailable(updatedBook.getEbookAvailable());
        existing.setEbookPrice(updatedBook.getEbookPrice());
        return bookRepository.save(existing);
    }

    public Book purchaseBook(Long id, int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Purchase quantity must be at least 1.");
        }
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found with id: " + id));
        if (book.getStock() < quantity) {
            throw new RuntimeException("Not enough stock for: " + book.getTitle());
        }
        book.setStock(book.getStock() - quantity);
        return bookRepository.save(book);
    }

    public void deleteBook(Long id) {
        bookRepository.deleteById(id);
    }
}
