import React, { useState, useEffect, useRef } from 'react';
import { Search, X, ArrowRight, Star } from 'lucide-react';
import { Product } from '../types/shopify';
import { useStoreConfig } from '../context/StoreConfigContext';
import { MOCK_PRODUCTS } from '../data/mockProducts';

interface SearchModalProps {
  onSelectProduct: (product: Product) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ onSelectProduct }) => {
  const { isSearchOpen, setIsSearchOpen, formatMoney } = useStoreConfig();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isSearchOpen]);

  if (!isSearchOpen) return null;

  const filtered = query.trim()
    ? MOCK_PRODUCTS.filter((p) => {
        const q = query.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.vendor.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
    : [];

  const trendingTags = ['Minimal Chronograph', 'Wireless Headphones', 'Technical Runner', 'Heavyweight Hoodie', 'Leather Wallet'];

  return (
    <div
      id="search-modal-backdrop"
      onClick={() => setIsSearchOpen(false)}
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-start justify-center p-4 sm:pt-20"
    >
      <div
        id="search-modal-box"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white text-neutral-900 rounded-3xl border border-neutral-200 shadow-2xl overflow-hidden animate-scale-in"
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-6 py-4 border-b border-neutral-200 bg-neutral-50/60">
          <Search className="w-4 h-4 text-neutral-400 mr-3 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search products, materials, collections..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm font-mono text-neutral-900 placeholder-neutral-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-full text-neutral-400 hover:text-neutral-700 mr-2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono bg-white rounded text-neutral-400 border border-neutral-200">
            ESC
          </kbd>
        </div>

        {/* Content Box */}
        <div className="max-h-[55vh] overflow-y-auto p-6 space-y-4">
          {query.trim() ? (
            <div>
              <div className="text-[11px] font-mono text-neutral-500 uppercase tracking-wider mb-3">
                Results ({filtered.length})
              </div>

              {filtered.length > 0 ? (
                <div className="space-y-2">
                  {filtered.map((product) => (
                    <div
                      key={product.id}
                      onClick={() => {
                        onSelectProduct(product);
                        setIsSearchOpen(false);
                      }}
                      className="p-3 rounded-2xl bg-neutral-50/60 hover:bg-neutral-100 border border-neutral-200/80 cursor-pointer flex items-center space-x-3.5 transition-colors group"
                    >
                      <img
                        src={product.featuredImage.url}
                        alt={product.title}
                        className="w-12 h-12 rounded-xl object-cover bg-white"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-semibold text-neutral-900 truncate group-hover:text-neutral-600 transition-colors">
                          {product.title}
                        </h4>
                        <div className="flex items-center space-x-2 mt-0.5">
                          <span className="text-xs font-mono font-bold text-neutral-900">
                            {formatMoney(product.priceRange.minVariantPrice.amount)}
                          </span>
                          <span className="text-[10px] font-mono text-neutral-500 flex items-center">
                            <Star className="w-2.5 h-2.5 text-neutral-800 fill-current mr-0.5" />
                            {product.rating}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 group-hover:translate-x-1 transition-all" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-neutral-400 font-mono text-xs">
                  No matching products found
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500 font-medium">
                Trending Searches
              </h3>
              <div className="flex flex-wrap gap-2">
                {trendingTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="px-3.5 py-1.5 rounded-full bg-neutral-50 text-xs font-mono text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 border border-neutral-200 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
