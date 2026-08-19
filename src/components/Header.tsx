import React from 'react';
import { useStoreConfig } from '../context/StoreConfigContext';
import { useCart } from '../context/CartContext';
import {
  Search,
  ShoppingBag,
  Heart,
  Terminal,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { CurrencyCode } from '../types/shopify';

interface HeaderProps {
  onSelectCategory?: (category: string) => void;
  selectedCategory?: string;
}

export const Header: React.FC<HeaderProps> = ({ onSelectCategory, selectedCategory = 'all-products' }) => {
  const {
    currency,
    setCurrency,
    wishlist,
    setIsSearchOpen,
    setIsInspectorOpen,
    setIsWishlistOpen,
  } = useStoreConfig();

  const { cart, setIsCartDrawerOpen } = useCart();

  const navCategories = [
    { label: 'All', value: 'all-products' },
    { label: 'Apparel', value: 'apparel' },
    { label: 'Footwear', value: 'footwear' },
    { label: 'Audio & Tech', value: 'tech' },
    { label: 'Accessories', value: 'accessories' },
  ];

  return (
    <header id="site-header" className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-neutral-200/80 transition-colors">
      {/* Minimal Top Notification Bar */}
      <div id="announcement-bar" className="bg-neutral-50 border-b border-neutral-200/60 text-neutral-600 text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-neutral-900"></span>
            <span className="font-normal text-neutral-700">
              Complimentary shipping worldwide on orders over $150
            </span>
          </div>

          <div className="flex items-center space-x-6 text-xs text-neutral-500">
            <span className="hidden md:inline">
              Use code <strong className="text-neutral-900 font-mono">WELCOME10</strong> for 10% off
            </span>

            {/* Live GraphQL Telemetry Button */}
            <button
              id="header-graphql-inspector-btn"
              onClick={() => setIsInspectorOpen(true)}
              className="inline-flex items-center space-x-1.5 text-neutral-600 hover:text-neutral-900 transition-colors px-2 py-0.5 rounded bg-neutral-200/60 hover:bg-neutral-200 text-[11px] font-mono"
              title="Shopify Storefront GraphQL Console"
            >
              <Terminal className="w-3 h-3 text-neutral-700" />
              <span>GraphQL</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-18 flex items-center justify-between">
          {/* Brand Logo & Main Navigation */}
          <div className="flex items-center space-x-10">
            <a
              id="brand-logo"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                if (onSelectCategory) onSelectCategory('all-products');
              }}
              className="group flex flex-col"
            >
              <span className="text-xl font-bold tracking-tight text-neutral-900 uppercase">
                MONO<span className="text-neutral-400 font-normal">STORE</span>
              </span>
            </a>

            {/* Category Nav Links */}
            <nav id="desktop-category-nav" className="hidden md:flex items-center space-x-8 text-sm">
              {navCategories.map((cat) => {
                const isActive = selectedCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    id={`nav-cat-${cat.value}`}
                    onClick={() => {
                      if (onSelectCategory) onSelectCategory(cat.value);
                      const catalog = document.getElementById('catalog-section');
                      if (catalog) catalog.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`relative py-6 transition-colors font-medium text-xs uppercase tracking-wider ${
                      isActive
                        ? 'text-neutral-900 font-semibold'
                        : 'text-neutral-500 hover:text-neutral-900'
                    }`}
                  >
                    <span>{cat.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-neutral-900 rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Action Tools & Controls */}
          <div className="flex items-center space-x-3 sm:space-x-5">
            {/* Search Input Trigger */}
            <button
              id="header-search-trigger"
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center space-x-3 bg-neutral-50 hover:bg-neutral-100 text-neutral-500 hover:text-neutral-800 text-xs px-3.5 py-2 rounded-full border border-neutral-200 transition-all text-left"
              aria-label="Search catalog"
            >
              <Search className="w-3.5 h-3.5 text-neutral-400" />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="hidden sm:inline text-[10px] font-mono bg-white px-1.5 py-0.5 rounded text-neutral-400 border border-neutral-200">
                ⌘K
              </kbd>
            </button>

            {/* Currency Selector */}
            <div className="relative">
              <select
                id="currency-selector"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="appearance-none text-xs font-mono font-medium text-neutral-700 bg-neutral-50 hover:bg-neutral-100 pl-3 pr-7 py-2 rounded-full cursor-pointer focus:outline-none border border-neutral-200 transition-colors"
                aria-label="Select Currency"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="JPY">JPY (¥)</option>
                <option value="CAD">CAD ($)</option>
              </select>
              <ChevronDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400" />
            </div>

            {/* Wishlist Button */}
            <button
              id="header-wishlist-btn"
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2.5 text-neutral-600 hover:text-neutral-900 bg-neutral-50 hover:bg-neutral-100 rounded-full border border-neutral-200 transition-colors"
              aria-label="View Wishlist"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-neutral-900 text-white text-[10px] font-bold flex items-center justify-center font-mono">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Trigger */}
            <button
              id="header-cart-btn"
              onClick={() => setIsCartDrawerOpen(true)}
              className="relative flex items-center space-x-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-full font-medium text-xs transition-all active:scale-95 shadow-sm"
              aria-label="Open Shopping Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline uppercase text-[11px] tracking-wider">Bag</span>
              <span className="bg-neutral-700 text-white text-[10px] px-1.5 py-0.5 rounded-full font-mono font-semibold">
                {cart.totalQuantity}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
