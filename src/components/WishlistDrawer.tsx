import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStoreConfig } from '../context/StoreConfigContext';
import { useCart } from '../context/CartContext';
import { MOCK_PRODUCTS } from '../data/mockProducts';
import { Product } from '../types/shopify';

interface WishlistDrawerProps {
  onOpenProduct: (product: Product) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({ onOpenProduct }) => {
  const { isWishlistOpen, setIsWishlistOpen, wishlist, toggleWishlist, formatMoney } = useStoreConfig();
  const { addItem } = useCart();

  if (!isWishlistOpen) return null;

  const wishlistedProducts = MOCK_PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div
      id="wishlist-drawer-backdrop"
      onClick={() => setIsWishlistOpen(false)}
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end transition-opacity"
    >
      <div
        id="wishlist-drawer-panel"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white text-neutral-900 h-full shadow-2xl flex flex-col justify-between border-l border-neutral-200 animate-slide-left p-6 sm:p-7"
      >
        <div>
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-neutral-200">
            <div>
              <h3 className="font-bold text-lg text-neutral-900">
                Wishlist <span className="text-neutral-400 font-mono text-sm font-normal">({wishlistedProducts.length})</span>
              </h3>
            </div>
            <button
              onClick={() => setIsWishlistOpen(false)}
              className="p-1.5 text-neutral-400 hover:text-neutral-900 bg-neutral-100 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {wishlistedProducts.length > 0 ? (
            wishlistedProducts.map((product) => (
              <div
                key={product.id}
                className="flex space-x-3.5 p-3 rounded-2xl bg-neutral-50 border border-neutral-200"
              >
                <img
                  src={product.featuredImage.url}
                  alt={product.title}
                  className="w-16 h-18 bg-white rounded-xl object-cover flex-none"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 flex flex-col justify-between py-0.5">
                  <div>
                    <h5
                      onClick={() => {
                        onOpenProduct(product);
                        setIsWishlistOpen(false);
                      }}
                      className="text-xs font-semibold text-neutral-900 hover:text-neutral-600 cursor-pointer line-clamp-1"
                    >
                      {product.title}
                    </h5>
                    <span className="text-xs font-mono font-bold text-neutral-900 mt-0.5 block">
                      {formatMoney(product.priceRange.minVariantPrice.amount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => addItem(product.variants[0], product, 1, { openDrawer: true, notify: true })}
                      className="text-xs font-mono text-neutral-900 font-medium hover:underline flex items-center space-x-1"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>Move to Bag</span>
                    </button>
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="text-[11px] font-mono text-neutral-400 hover:text-rose-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-16">
              <p className="text-base font-semibold text-neutral-900">Your wishlist is empty</p>
              <button
                onClick={() => setIsWishlistOpen(false)}
                className="px-5 py-2 rounded-full bg-neutral-900 text-white font-medium text-xs uppercase tracking-wider"
              >
                Discover Products
              </button>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-neutral-200">
          <button
            onClick={() => setIsWishlistOpen(false)}
            className="w-full py-3 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-mono text-xs uppercase tracking-wider transition-colors"
          >
            Continue Browsing
          </button>
        </div>
      </div>
    </div>
  );
};
