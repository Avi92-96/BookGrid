import { useCallback, useMemo, useState } from 'react';
import { LoginModal } from './components/LoginModal';
import { BookDetailsModal } from './components/BookDetailsModal';
import { BookGrid } from './components/BookGrid';
import { BookModal } from './components/BookModal';
import { FilterBar } from './components/FilterBar';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrdersDrawer } from './components/OrdersDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { useAuth } from './hooks/useAuth';
import { useBookFilters } from './hooks/useBookFilters';
import { useBooks } from './hooks/useBooks';
import { useCart } from './hooks/useCart';
import { useTheme } from './hooks/useTheme';
import { useWishlist } from './hooks/useWishlist';
import type { Book } from './types';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const { user, isAdmin, authNotice, clearAuthNotice, login, logout } = useAuth();
  const { wishlistSet, isWishlisted, toggleWishlist } = useWishlist();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginPromptMessage, setLoginPromptMessage] = useState<string | null>(null);
  const [postLoginAction, setPostLoginAction] = useState<'checkout' | 'orders' | null>(null);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const [catalogBooks, setCatalogBooks] = useState<Book[]>([]);
  const {
    cartQuantities, cartItems, cartCount, clampToCatalog,
    addToCart, increaseQuantity, decreaseQuantity, removeFromCart, clearCart,
  } = useCart(catalogBooks);

  const handleCatalogLoaded = useCallback((data: Book[]) => {
    setCatalogBooks(data);
    clampToCatalog(data);
  }, [clampToCatalog]);

  const { books, isLoading, error, refreshBooks, retryFetch } = useBooks(handleCatalogLoaded);
  const filters = useBookFilters(books, wishlistSet);

  const selectedBook = useMemo(
    () => (selectedBookId === null ? null : books.find((b) => b.id === selectedBookId) ?? null),
    [books, selectedBookId],
  );
  const cartTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cartItems],
  );

  const openBookModal = (book: Book | null = null) => {
    if (!isAdmin) return;
    setEditingBook(book);
    setIsBookModalOpen(true);
  };

  const openLoginPrompt = (action: 'checkout' | 'orders' | null, message: string | null) => {
    clearAuthNotice();
    setPostLoginAction(action);
    setLoginPromptMessage(message);
    setIsLoginModalOpen(true);
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    if (!user) return openLoginPrompt('checkout', 'Sign in to continue to checkout');
    setIsCheckoutOpen(true);
  };

  const handleOpenOrders = () => {
    if (!user) return openLoginPrompt('orders', 'Sign in to view your orders');
    setIsOrdersOpen(true);
  };

  const handleCatalogMutation = async (message: string) => {
    await refreshBooks();
    setActionMessage(message);
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#F8FAFC] text-[#0F172A] transition-colors dark:bg-[#050508] dark:text-zinc-300">
      <div className="midnight-glow-top pointer-events-none fixed inset-x-0 top-0 z-0 hidden h-[520px] dark:block" aria-hidden="true" />
      <div className="midnight-glow-bottom pointer-events-none fixed inset-x-0 bottom-0 z-0 hidden h-[360px] dark:block" aria-hidden="true" />

      <Header
        cartCount={cartCount} cartTotal={cartTotal} isAdmin={isAdmin} theme={theme} user={user}
        onToggleTheme={toggleTheme} onOpenCart={() => setIsCartOpen(true)} onOpenOrders={handleOpenOrders}
        onOpenAddBook={() => openBookModal(null)}
        onOpenLogin={() => openLoginPrompt(null, null)}
        onLogout={() => { logout(); setIsCheckoutOpen(false); setIsOrdersOpen(false); setIsBookModalOpen(false); setEditingBook(null); setActionMessage('Signed out successfully.'); }}
      />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
        {!isLoading && !error && (
          <>
            <Hero books={books} searchQuery={filters.searchQuery} onSearchChange={filters.setSearchQuery} isAdmin={isAdmin} />
            <FilterBar
              categories={filters.categories} selectedCategory={filters.activeCategory} onCategoryChange={filters.setSelectedCategory}
              inStockOnly={filters.inStockOnly} onInStockOnlyChange={filters.setInStockOnly}
              savedOnly={filters.savedOnly} savedCount={filters.savedCount} onSavedOnlyChange={filters.setSavedOnly}
              ebookOnly={filters.ebookOnly} onEbookOnlyChange={filters.setEbookOnly}
              sortBy={filters.sortBy} onSortChange={filters.setSortBy}
            />
          </>
        )}

        {authNotice && (
          <div role="alert" className="mb-6 flex items-center justify-between rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900 shadow-sm dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200 dark:backdrop-blur-md">
            <span>{authNotice}</span>
            <div className="ml-4 flex items-center gap-3">
              <button type="button" onClick={() => openLoginPrompt(null, null)} className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-blue-500">Sign In</button>
              <button type="button" onClick={clearAuthNotice} className="text-xs font-semibold underline hover:no-underline">Dismiss</button>
            </div>
          </div>
        )}

        {actionMessage && (
          <div role="status" className="mb-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <span>{actionMessage}</span>
            <button type="button" onClick={() => setActionMessage(null)} className="ml-4 text-xs font-semibold underline hover:no-underline">Dismiss</button>
          </div>
        )}

        <BookGrid
          books={filters.filteredBooks} cartQuantities={cartQuantities} wishlistSet={wishlistSet}
          isLoading={isLoading} error={error} hasActiveFilters={filters.hasActiveFilters} isAdmin={isAdmin}
          onSelectBook={(book) => setSelectedBookId(book.id)} onToggleWishlist={toggleWishlist}
          onAddToCart={(book) => { setActionMessage(null); addToCart(book); }}
          onEditBook={(book) => openBookModal(book)} onBookDeleted={() => handleCatalogMutation('Book removed from catalog.')}
          onResetFilters={filters.resetFilters} onOpenAddBook={() => openBookModal(null)} onRetry={retryFetch}
        />
      </main>

      <Footer />

      {selectedBook && (
        <BookDetailsModal
          key={selectedBook.id} book={selectedBook} cartQuantity={cartQuantities[selectedBook.id] ?? 0}
          isWishlisted={isWishlisted(selectedBook.id)} defaultReviewerName={user?.name}
          onClose={() => setSelectedBookId(null)} onToggleWishlist={toggleWishlist}
          onAddToCart={(book, format) => { setActionMessage(null); addToCart(book, format); }}
        />
      )}

      {isBookModalOpen && isAdmin && (
        <BookModal
          key={editingBook ? editingBook.id : 'new'} bookToEdit={editingBook} onClose={() => setIsBookModalOpen(false)}
          onSaved={(mode) => handleCatalogMutation(mode === 'added' ? 'Book added to catalog.' : 'Book updated in catalog.')}
        />
      )}

      {isLoginModalOpen && (
        <LoginModal
          promptMessage={loginPromptMessage}
          onClose={() => { setIsLoginModalOpen(false); setPostLoginAction(null); setLoginPromptMessage(null); }}
          onLogin={(name, email, adminMode = false) => {
            login(name, email, adminMode);
            setActionMessage(adminMode ? 'Signed in as Admin.' : `Signed in as ${name}.`);
            if (!adminMode) {
              if (postLoginAction === 'checkout') setIsCheckoutOpen(true);
              if (postLoginAction === 'orders') setIsOrdersOpen(true);
            }
            setPostLoginAction(null);
            setLoginPromptMessage(null);
          }}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen} items={cartItems} isSignedIn={Boolean(user)} onClose={() => setIsCartOpen(false)}
        onIncreaseQuantity={increaseQuantity} onDecreaseQuantity={decreaseQuantity} onRemoveItem={removeFromCart}
        onClearCart={clearCart} onProceedToCheckout={handleProceedToCheckout}
      />

      {isCheckoutOpen && user && (
        <CheckoutModal
          key={user.email} items={cartItems} userName={user.name} userEmail={user.email}
          onClose={() => setIsCheckoutOpen(false)}
          onOrderSuccess={async () => { clearCart(); await refreshBooks(); }}
          onViewOrders={() => { setIsCheckoutOpen(false); setIsOrdersOpen(true); }}
        />
      )}

      <OrdersDrawer isOpen={isOrdersOpen && Boolean(user)} userEmail={user?.email} onClose={() => setIsOrdersOpen(false)} />
    </div>
  );
}

export default App;
