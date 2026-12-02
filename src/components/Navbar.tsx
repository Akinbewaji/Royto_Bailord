import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Search, 
  User as UserIcon, 
  Menu, 
  X, 
  Package, 
  LogOut, 
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { useCart } from '../context/CartContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';

interface NavbarProps {
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenOrderHistory: () => void;
  onNavigateHome: () => void;
  currentView: 'shop' | 'checkout';
  onNavigateCheckout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onOpenOrderHistory,
  onNavigateHome,
  currentView,
  onNavigateCheckout
}) => {
  const { itemsCount, setIsCartOpen } = useCart();
  const { user, isAuthenticated, logout, setShowAuthModal, setAuthView } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const categories = ['All', 'Tech & Audio', 'Bags & Travel', 'Accessories', 'Home & Living', 'Apparel'];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200/80 transition-all">
      {/* Top Privilege Bar */}
      <div className="bg-[#007FC7] text-white text-xs py-2 px-4 text-center tracking-wider font-medium flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-white animate-pulse" />
        <span>Complimentary Insured Delivery on orders over $150 &bull; Use code <strong className="text-white bg-white/20 px-1.5 py-0.5 rounded tracking-widest font-mono">BAILORD15</strong> for 15% off</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-neutral-700 hover:text-black rounded-lg focus:outline-none"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Brand Logo */}
          <div className="flex items-center gap-3 cursor-pointer select-none" onClick={onNavigateHome}>
            <div className="w-10 h-10 bg-[#007FC7] rounded-lg flex items-center justify-center text-white font-serif font-black text-xl shadow-md border border-[#006eb0]">
              B
            </div>
            <div>
              <span className="font-serif font-bold text-2xl tracking-tight text-neutral-950 block leading-tight">
                BAILORD
              </span>
              <span className="text-[10px] tracking-[0.25em] text-[#007FC7] uppercase font-semibold block -mt-1">
                STORES
              </span>
            </div>
          </div>

          {/* Desktop Categories */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => {
                  onSelectCategory(cat);
                  if (currentView !== 'shop') onNavigateHome();
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all ${
                  activeCategory === cat && currentView === 'shop'
                    ? 'bg-[#007FC7] text-white shadow-sm'
                    : 'text-neutral-600 hover:text-[#007FC7] hover:bg-sky-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </nav>

          {/* Search, Auth, Bag Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Search Input Desktop */}
            <div className="hidden sm:flex items-center relative w-44 md:w-60">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={e => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-neutral-100/80 border border-neutral-200 rounded-full focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007FC7]/20 focus:border-[#007FC7] transition-all placeholder:text-neutral-400"
              />
              {searchQuery && (
                <button 
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 text-neutral-400 hover:text-neutral-700 text-xs"
                >
                  &times;
                </button>
              )}
            </div>

            {/* Mobile Search Toggle */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="sm:hidden p-2 text-neutral-700 hover:text-black rounded-full hover:bg-neutral-100"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Google Authentication Section */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 pl-2 rounded-full border border-neutral-200 hover:border-[#007FC7] bg-white hover:bg-sky-50 transition-all text-left shadow-2xs"
                >
                  {user.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover border border-[#007FC7]"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[#007FC7] text-white font-medium flex items-center justify-center text-xs">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="hidden md:inline-block text-xs font-semibold text-neutral-800 max-w-[100px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400 mr-1" />
                </button>

                {userDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-neutral-200 py-2 z-50 animate-in fade-in slide-in-from-top-2"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-neutral-100">
                      <p className="text-xs text-neutral-500">Signed in with Google</p>
                      <p className="text-sm font-semibold text-neutral-900 truncate">{user.name}</p>
                      <p className="text-xs text-neutral-500 truncate">{user.email}</p>
                    </div>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onOpenOrderHistory();
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs text-neutral-700 hover:bg-sky-50 hover:text-[#007FC7] flex items-center gap-2 transition-colors font-medium"
                    >
                      <Package className="w-4 h-4 text-neutral-500" />
                      <span>Order History</span>
                    </button>

                    <div className="border-t border-neutral-100 my-1"></div>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors font-medium"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  id="navbar-signin-btn"
                  onClick={() => { setAuthView('login'); setShowAuthModal(true); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-300 hover:border-[#007FC7] bg-white text-xs font-medium text-neutral-800 hover:text-[#007FC7] transition-all shadow-2xs"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign In</span>
                </button>
                <button
                  id="navbar-signup-btn"
                  onClick={() => { setAuthView('signup'); setShowAuthModal(true); }}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#007FC7] text-xs font-medium text-white hover:bg-[#006eb0] transition-all shadow-sm"
                >
                  Join
                </button>
              </div>
            )}

            {/* Shopping Bag Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-full bg-[#007FC7] text-white hover:bg-[#006eb0] transition-transform active:scale-95 shadow-sm flex items-center justify-center"
              aria-label="View Shopping Bag"
            >
              <ShoppingBag className="w-4 h-4" />
              {itemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-white text-[#007FC7] font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#007FC7] shadow-xs">
                  {itemsCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar Expandable */}
        {searchOpen && (
          <div className="sm:hidden pb-3 pt-1">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search products, categories..."
                value={searchQuery}
                onChange={e => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-neutral-100 border border-neutral-200 rounded-lg focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-neutral-100 animate-in fade-in slide-in-from-top-2">
            <div className="flex flex-col gap-1 pb-3">
              <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider px-3 mb-1">
                Collections
              </span>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => {
                    onSelectCategory(cat);
                    setMobileMenuOpen(false);
                    if (currentView !== 'shop') onNavigateHome();
                  }}
                  className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeCategory === cat && currentView === 'shop'
                      ? 'bg-[#007FC7] text-white'
                      : 'text-neutral-700 hover:bg-sky-50 hover:text-[#007FC7]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="border-t border-neutral-100 pt-3 flex flex-col gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateCheckout();
                }}
                className="w-full text-left px-3 py-2 text-sm font-medium text-neutral-800 hover:bg-sky-50 rounded-lg flex items-center justify-between"
              >
                <span>Checkout Page</span>
                <span className="text-xs bg-sky-100 text-[#007FC7] px-2 py-0.5 rounded-full font-semibold">
                  {itemsCount} items
                </span>
              </button>

              {isAuthenticated && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenOrderHistory();
                  }}
                  className="w-full text-left px-3 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100 rounded-lg flex items-center gap-2"
                >
                  <Package className="w-4 h-4 text-neutral-500" />
                  <span>My Orders (Neon DB)</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
