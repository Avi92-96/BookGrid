package com.bookgrid;

import com.bookgrid.model.Book;
import com.bookgrid.repository.BookRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Configuration
public class DataSeeder {

    private record StarterBook(
            String title, String author, String category, double price, int stock,
            String isbn, int pageCount, String description) {
        String coverUrl() {
            return "https://covers.openlibrary.org/b/isbn/" + isbn + "-L.jpg?default=false";
        }
    }

    @Bean
    CommandLineRunner seedBooks(BookRepository bookRepository) {
        return args -> {
            List<Book> booksToUpdate = new ArrayList<>();
            Map<String, Book> existingByTitle = new HashMap<>();
            for (Book existing : bookRepository.findAll()) {
                if (existing.getEbookAvailable() == null
                        || !existing.getEbookAvailable()
                        || existing.getEbookPrice() == null
                        || existing.getEbookPrice() <= 0) {
                    existing.setEbookAvailable(true);
                    double basePrice = existing.getPrice() != null ? existing.getPrice() : 0.0;
                    existing.setEbookPrice((double) Math.round(basePrice * 0.6));
                    booksToUpdate.add(existing);
                }

                String title = existing.getTitle();
                if (title != null) {
                    existingByTitle.put(title.trim().toLowerCase(Locale.ROOT), existing);
                }
            }
            if (!booksToUpdate.isEmpty()) {
                bookRepository.saveAll(booksToUpdate);
            }

            List<StarterBook> starterBooks = List.of(
                    new StarterBook("Clean Code", "Robert C. Martin", "Programming", 699.0, 12, "9780132350884", 464,
                            "A practical handbook of agile software craftsmanship packed with real-world refactoring case studies. Learn how to write readable, maintainable code that stands the test of time."),
                    new StarterBook("The Pragmatic Programmer", "David Thomas & Andrew Hunt", "Programming", 799.0, 8, "9780135957059", 352,
                            "Timeless lessons on software engineering habits, orthogonal design, and pragmatic problem solving. Essential reading for developers looking to master their craft."),
                    new StarterBook("Designing Data-Intensive Applications", "Martin Kleppmann", "Programming", 1299.0, 6, "9781449373320", 616,
                            "A deep exploration of the principles behind reliable, scalable, and maintainable distributed systems. Covers storage engines, replication, partitioning, and stream processing."),
                    new StarterBook("Refactoring", "Martin Fowler", "Programming", 849.0, 9, "9780134757599", 448,
                            "A comprehensive catalog of proven code transformations that improve software structure without changing behavior. Shows how small, disciplined steps keep codebases healthy."),
                    new StarterBook("Introduction to Algorithms", "Thomas H. Cormen", "Programming", 1199.0, 5, "9780262046305", 1312,
                            "The authoritative reference on algorithms, data structures, and computational complexity. Balances rigorous mathematical analysis with clear, accessible pseudocode."),
                    new StarterBook("The Alchemist", "Paulo Coelho", "Fiction", 399.0, 16, "9780062315007", 208,
                            "An inspiring fable about Santiago, an Andalusian shepherd boy who journeys across the desert in search of treasure. A timeless meditation on destiny, courage, and listening to one's heart."),
                    new StarterBook("Project Hail Mary", "Andy Weir", "Fiction", 599.0, 7, "9780593135204", 496,
                            "A lone astronaut awakens aboard a distant spacecraft with no memory and the survival of Earth resting on his shoulders. Combines sharp scientific problem-solving with an unforgettable interstellar friendship."),
                    new StarterBook("Dune", "Frank Herbert", "Fiction", 649.0, 10, "9780441172719", 688,
                            "Set on the desert planet Arrakis, young Paul Atreides is thrust into a fierce struggle over the universe's most precious resource. A monumental epic of politics, ecology, and human potential."),
                    new StarterBook("The Kite Runner", "Khaled Hosseini", "Fiction", 449.0, 14, "9781594631931", 371,
                            "A sweeping story of friendship, betrayal, and redemption set against the turbulent history of modern Afghanistan. Follows Amir's lifelong quest to atone for a childhood failure."),
                    new StarterBook("The Midnight Library", "Matt Haig", "Fiction", 429.0, 12, "9780525559474", 304,
                            "Between life and death lies a library where every book offers a chance to try another life you could have lived. A heartfelt exploration of regret, hope, and what makes life worth living."),
                    new StarterBook("Atomic Habits", "James Clear", "Self-Help", 499.0, 22, "9780735211292", 320,
                            "A proven framework for building good habits and breaking bad ones through tiny, compounding daily changes. Grounded in psychology and neuroscience with actionable strategies."),
                    new StarterBook("Deep Work", "Cal Newport", "Self-Help", 449.0, 11, "9781455586691", 304,
                            "Explains why distraction-free concentration is the rarest and most valuable skill in the modern economy. Offers concrete rituals to reclaim focus and produce meaningful work."),
                    new StarterBook("Man's Search for Meaning", "Viktor E. Frankl", "Self-Help", 349.0, 18, "9780807014271", 184,
                            "Psychiatrist Viktor Frankl recounts his survival in Nazi concentration camps and introduces logotherapy. Reveals how finding purpose sustains human resilience even in unimaginable suffering."),
                    new StarterBook("The 7 Habits of Highly Effective People", "Stephen R. Covey", "Self-Help", 529.0, 15, "9781982137274", 464,
                            "A principle-centered approach to solving personal and professional challenges through character ethics. Guides readers from dependence to independence and effective collaboration."),
                    new StarterBook("The Psychology of Money", "Morgan Housel", "Finance", 459.0, 20, "9780857197689", 256,
                            "Nineteen short stories exploring the strange ways people think about money, greed, and happiness. Shows that financial success depends far more on behavior than spreadsheets."),
                    new StarterBook("Rich Dad Poor Dad", "Robert T. Kiyosaki", "Finance", 429.0, 19, "9781612680194", 336,
                            "Contrasts two distinct mindsets toward money, assets, and financial independence. Challenges conventional beliefs about earning, saving, and building long-term wealth."),
                    new StarterBook("The Intelligent Investor", "Benjamin Graham", "Finance", 549.0, 8, "9780060555665", 640,
                            "The foundational guide to value investing, margin of safety, and disciplined market temperament. Teaches investors how to avoid costly emotional mistakes over decades."),
                    new StarterBook("Thinking, Fast and Slow", "Daniel Kahneman", "Finance", 579.0, 10, "9780374533557", 499,
                            "Nobel laureate Daniel Kahneman unveils the two systems that drive human judgment and decision-making. Exposes cognitive biases that shape how we assess risk and value."),
                    new StarterBook("A Brief History of Time", "Stephen Hawking", "Science", 449.0, 13, "9780553380163", 212,
                            "Explains black holes, the Big Bang, and spacetime in clear terms for general readers. Covers how modern physics approaches the origins and fate of the universe."),
                    new StarterBook("Cosmos", "Carl Sagan", "Science", 599.0, 9, "9780345539434", 384,
                            "Traces 14 billion years of cosmic evolution alongside the history of astronomy and space exploration. Connects scientific method with the story of human inquiry."),
                    new StarterBook("The Selfish Gene", "Richard Dawkins", "Science", 499.0, 7, "9780198788607", 360,
                            "Reframes evolution from the gene's-eye view to explain altruism, cooperation, and survival in nature. A lucid, influential classic of modern evolutionary biology."),
                    new StarterBook("Astrophysics for People in a Hurry", "Neil deGrasse Tyson", "Science", 399.0, 16, "9780393609394", 224,
                            "Distills the essentials of dark matter, quantum physics, and cosmic origins into brisk, witty chapters. Designed for curious minds seeking clarity on the universe."),
                    new StarterBook("Sapiens: A Brief History of Humankind", "Yuval Noah Harari", "History", 649.0, 25, "9780062316097", 464,
                            "Charts how Homo sapiens rose from inconsequential foragers to rulers of the planet through shared myths and revolutions. Connects biology, economics, and history in a bold narrative."),
                    new StarterBook("Guns, Germs, and Steel", "Jared Diamond", "History", 699.0, 8, "9780393354324", 528,
                            "Examines how geography, agriculture, and domesticated animals shaped the divergent paths of human societies. Argues that environmental factors drove global inequality."),
                    new StarterBook("India After Gandhi", "Ramachandra Guha", "History", 799.0, 11, "9780060198817", 944,
                            "A detailed history of India from independence in 1947 through the modern era. Covers the political, social, and cultural developments of the republic."),
                    new StarterBook("The Silk Roads", "Peter Frankopan", "History", 599.0, 4, "9781101912379", 656,
                            "Places Central Asia and the historic trade routes linking East and West at the center of world history. Shows how empires, faiths, and commerce reshaped civilizations."),
                    new StarterBook("1984", "George Orwell", "Classics", 249.0, 24, "9780451524935", 328,
                            "Winston Smith struggles to preserve truth and individuality inside a totalitarian surveillance state. Orwell's chilling masterpiece remains an urgent warning about language and power."),
                    new StarterBook("To Kill a Mockingbird", "Harper Lee", "Classics", 379.0, 12, "9780060935467", 336,
                            "Seen through the eyes of young Scout Finch, a small Southern town confronts prejudice when Atticus Finch defends an innocent man. A deeply moving classic on empathy and moral courage."),
                    new StarterBook("The Great Gatsby", "F. Scott Fitzgerald", "Classics", 299.0, 17, "9780743273565", 180,
                            "Jay Gatsby's lavish Jazz Age parties mask an obsessive longing for Daisy Buchanan and the elusive American Dream. Fitzgerald's prose captures both dazzling glamour and quiet tragedy."),
                    new StarterBook("Pride and Prejudice", "Jane Austen", "Classics", 279.0, 15, "9780141439518", 432,
                            "Elizabeth Bennet and Mr. Darcy clash over pride, class, and first impressions in Regency England. Austen's sparkling wit turns social comedy into an enduring love story.")
            );

            for (StarterBook starter : starterBooks) {
                Book existing = existingByTitle.get(starter.title().trim().toLowerCase(Locale.ROOT));
                if (existing == null) {
                    bookRepository.save(new Book(
                            null, starter.title(), starter.author(), starter.category(),
                            starter.price(), starter.stock(), starter.coverUrl(),
                            starter.pageCount(), starter.description(),
                            true, (double) Math.round(starter.price() * 0.6)
                    ));
                    continue;
                }

                boolean needsBackfill = false;
                String existingCover = existing.getCoverImageUrl();
                if (isBlank(existingCover) || !existingCover.contains("?default=false")) {
                    existing.setCoverImageUrl(starter.coverUrl());
                    needsBackfill = true;
                }
                if (existing.getPageCount() == null || existing.getPageCount() <= 0) {
                    existing.setPageCount(starter.pageCount());
                    needsBackfill = true;
                }
                if (isBlank(existing.getDescription())) {
                    existing.setDescription(starter.description());
                    needsBackfill = true;
                }
                if (needsBackfill) {
                    bookRepository.save(existing);
                }
            }
        };
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
