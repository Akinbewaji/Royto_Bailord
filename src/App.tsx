import React, { useState, useEffect, useMemo } from 'react';
import { Analytics } from "@vercel/analytics/next"
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { CartProvider, useCart } from './context/CartContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { SlideScreen } from './components/SlideScreen.tsx';
import { ProductCard } from './components/ProductCard.tsx';
import { ProductModal } from './components/ProductModal.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CheckoutView } from './components/CheckoutView.tsx';
import { OrderConfirmationModal } from './components/OrderConfirmationModal.tsx';
import { OrderHistoryModal } from './components/OrderHistoryModal.tsx';
import { AuthPageModal } from './components/AuthPageModal.tsx';
import { Footer } from './components/Footer.tsx';
import { Product, Order } from './types.ts';
import { SlidersHorizontal, Sparkles, Database, Mail, ShieldCheck } from 'lucide-react';

function Storefront() {
  const { isCartOpen, setIsCartOpen } = useCart();
  const { showAuthModal, setShowAuthModal } = useAuth();

  // Navigation State
  const [currentView, setCurrentView] = useState<'shop' | 'checkout'>('shop');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  // Products Data
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Modals State
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [mailgunResult, setMailgunResult] = useState<any>(null);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState<boolean>(false);

  // Fetch Products from Neon API backend
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeCategory && activeCategory !== 'All') {
        params.append('category', activeCategory);
      }
      if (searchQuery.trim()) {
        params.append('search', searchQuery.trim());
      }

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      if (data.products) {
        setProducts(data.products);
      }
    } catch (err) {
      console.warn('Failed to load products from API:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [activeCategory, searchQuery]);

  // Client-side Sorting
  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sortBy === 'price-asc') {
      return list.sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return list.sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating') {
      return list.sort((a, b) => b.rating - a.rating);
    }
    return list; // featured
  }, [products, sortBy]);

  const handleOrderSuccess = (order: Order, mailgun: any) => {
    setConfirmedOrder(order);
    setMailgunResult(mailgun);
    setCurrentView('shop');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans selection:bg-[#007FC7]/20 selection:text-[#007FC7]">
      
      {/* Navigation */}
      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={cat => {
          setActiveCategory(cat);
          setCurrentView('shop');
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenOrderHistory={() => setIsOrderHistoryOpen(true)}
        onNavigateHome={() => {
          setCurrentView('shop');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        currentView={currentView}
        onNavigateCheckout={() => {
          setCurrentView('checkout');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentView === 'checkout' ? (
          <CheckoutView
            onBackToShop={() => setCurrentView('shop')}
            onOrderSuccess={handleOrderSuccess}
          />
        ) : (
          <>
            {/* Featured Slide Screen */}
            <SlideScreen
              onExplore={() => {
                const el = document.getElementById('catalog-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              onFilterBestsellers={() => {
                setActiveCategory('All');
                setSortBy('rating');
                const el = document.getElementById('catalog-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              onSelectCategory={cat => setActiveCategory(cat)}
            />

            {/* Catalog Section */}
            <section id="catalog-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              
              {/* Filter & Sort Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-neutral-200">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950">
                    {activeCategory === 'All' ? 'Curated Master Collection' : activeCategory}
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    {sortedProducts.length} enduring essentials &bull; Real-time Neon PostgreSQL sync
                  </p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-neutral-200 shadow-2xs text-xs text-neutral-700">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-500" />
                    <span className="font-semibold text-neutral-500">Sort:</span>
                    <select
                      value={sortBy}
                      onChange={e => setSortBy(e.target.value as any)}
                      className="bg-transparent focus:outline-none font-medium text-neutral-900 cursor-pointer"
                    >
                      <option value="featured">Featured Curations</option>
                      <option value="rating">Highest Rated</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Products Grid */}
              {loading ? (
                <div className="py-24 text-center">
                  <div className="w-10 h-10 border-3 border-neutral-200 border-t-[#007FC7] rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-xs font-semibold text-neutral-500">
                    Connecting to Neon Postgres database...
                  </p>
                </div>
              ) : sortedProducts.length === 0 ? (
                <div className="py-20 text-center bg-white rounded-3xl border border-neutral-200 p-8 shadow-sm">
                  <p className="text-base font-semibold text-neutral-800 mb-2">No products found</p>
                  <p className="text-xs text-neutral-500 mb-6">
                    Try adjusting your search criteria or category filter.
                  </p>
                  <button
                    onClick={() => {
                      setActiveCategory('All');
                      setSearchQuery('');
                    }}
                    className="px-6 py-2.5 rounded-full bg-[#007FC7] text-white text-xs font-semibold hover:bg-[#006eb0] transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
                  {sortedProducts.map(product => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenDetails={setSelectedProduct}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* The Bailord Standard - Editorial Feature Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
              <div className="bg-gradient-to-br from-[#007FC7] via-[#006ea8] to-[#004e7b] text-white rounded-3xl p-8 sm:p-14 overflow-hidden relative shadow-xl border border-[#007FC7]/30">
                <div className="max-w-2xl relative z-10 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-sky-200">
                    The Bailord Standard
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
                    Engineered with Neon. Confirmed with Mailgun. Secured with Google.
                  </h3>
                  <p className="text-sm text-sky-100/90 leading-relaxed">
                    Every order placed with Bailord leverages modern serverless architecture. Your shopping preferences, cart, and transactions are synchronized in Neon's distributed PostgreSQL database, protected with Google Cloud OAuth, and verified via instantaneous Mailgun confirmation receipts.
                  </p>
                  
                  <div className="pt-4 flex flex-wrap gap-4 text-xs font-semibold text-white">
                    <div className="flex items-center gap-2 bg-white/15 border border-white/20 px-3.5 py-1.5 rounded-full backdrop-blur-xs">
                      <Database className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Neon PostgreSQL Backend</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white/15 border border-white/20 px-3.5 py-1.5 rounded-full backdrop-blur-xs">
                      <Mail className="w-3.5 h-3.5 text-white" />
                      <span>Mailgun Delivery System</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white/15 border border-white/20 px-3.5 py-1.5 rounded-full backdrop-blur-xs">
                      <ShieldCheck className="w-3.5 h-3.5 text-sky-200" />
                      <span>Google Cloud Console Auth</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        onProceedToCheckout={() => {
          setCurrentView('checkout');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Product Detail Modal */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onCheckoutNow={() => {
          setCurrentView('checkout');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Order Confirmation Modal */}
      <OrderConfirmationModal
        order={confirmedOrder}
        mailgunResult={mailgunResult}
        onClose={() => setConfirmedOrder(null)}
        onViewOrderHistory={() => {
          setConfirmedOrder(null);
          setIsOrderHistoryOpen(true);
        }}
      />

      {/* Order History Modal */}
      {isOrderHistoryOpen && (
        <OrderHistoryModal
          onClose={() => setIsOrderHistoryOpen(false)}
          onSelectOrderReceipt={order => {
            setConfirmedOrder(order);
            setMailgunResult({
              success: true,
              simulated: order.mailgunStatus === 'simulated',
              previewHtml: undefined
            });
          }}
        />
      )}

      {/* Auth Modal (Sign In / Sign Up) */}
      {showAuthModal && (
        <AuthPageModal onClose={() => setShowAuthModal(false)} />
      )}

      {/* Footer */}
      <Footer
        onSelectCategory={cat => {
          setActiveCategory(cat);
          setCurrentView('shop');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenOrderHistory={() => setIsOrderHistoryOpen(true)}
      />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Storefront />
      </CartProvider>
    </AuthProvider>
  );
}
