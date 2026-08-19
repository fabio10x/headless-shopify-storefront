import React, { useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Sparkles,
  Lock,
  Tag,
  Gift,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStoreConfig } from '../context/StoreConfigContext';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onProceedToCheckout }) => {
  const {
    cart,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    updateQuantity,
    removeItem,
    applyDiscount,
    removeDiscount,
    setNote,
    freeShippingProgress,
    isCheckingOut,
    totalSavingsUSD,
  } = useCart();

  const { formatMoney } = useStoreConfig();

  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [showNoteField, setShowNoteField] = useState(Boolean(cart.note));

  if (!isCartDrawerOpen) return null;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCodeInput.trim()) return;

    const res = applyDiscount(promoCodeInput);
    if (!res.success) {
      setPromoError(res.message);
    } else {
      setPromoError('');
      setPromoCodeInput('');
    }
  };

  return (
    <div
      id="cart-drawer-backdrop"
      onClick={() => setIsCartDrawerOpen(false)}
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end transition-opacity"
    >
      <div
        id="cart-drawer-panel"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white text-neutral-900 h-full shadow-2xl flex flex-col justify-between border-l border-neutral-200 animate-slide-left overflow-hidden p-6 sm:p-7"
      >
        {/* Header */}
        <div>
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-neutral-200">
            <div>
              <h3 className="font-bold text-lg text-neutral-900">
                Shopping Bag <span className="text-neutral-400 font-mono text-sm font-normal">({cart.totalQuantity})</span>
              </h3>
            </div>
            <button
              id="close-cart-drawer-btn"
              onClick={() => setIsCartDrawerOpen(false)}
              className="p-1.5 text-neutral-500 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-full transition-colors"
              aria-label="Close Cart"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Minimal Free Shipping Progress Bar */}
          <div className="mb-5 p-3.5 rounded-xl bg-neutral-50 border border-neutral-200">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-neutral-600">Free Express Delivery:</span>
              <span className="font-medium text-neutral-900">
                {freeShippingProgress.eligible
                  ? 'Complimentary Delivery Unlocked'
                  : `${formatMoney(freeShippingProgress.remainingUSD)} away`}
              </span>
            </div>
            <div className="h-1.5 w-full bg-neutral-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-neutral-900 rounded-full transition-all duration-500"
                style={{ width: `${freeShippingProgress.percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {cart.lines.length > 0 ? (
            <div className="space-y-3">
              {cart.lines.map((line) => {
                const maxStock = line.merchandise.quantityAvailable || 10;
                return (
                  <div
                    key={line.id}
                    id={`cart-item-${line.id}`}
                    className="flex space-x-3.5 p-3 rounded-2xl bg-neutral-50/80 border border-neutral-200/80"
                  >
                    <img
                      src={line.merchandise.image?.url || line.merchandise.product.featuredImage.url}
                      alt={line.merchandise.product.title}
                      className="w-18 h-20 bg-neutral-100 rounded-xl object-cover flex-none"
                      referrerPolicy="no-referrer"
                    />

                    <div className="flex-1 flex flex-col justify-between py-0.5">
                      <div>
                        <div className="flex justify-between items-start">
                          <h5 className="text-xs font-semibold text-neutral-900 line-clamp-1">
                            {line.merchandise.product.title}
                          </h5>
                          <span className="text-xs font-mono font-bold text-neutral-900 ml-2">
                            {formatMoney(line.cost.totalAmount.amount)}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-neutral-500 mt-0.5">
                          {line.merchandise.selectedOptions.map((o) => `${o.value}`).join(' / ')}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center space-x-2 bg-white border border-neutral-200 rounded-lg px-2 py-0.5 shadow-2xs">
                          <button
                            onClick={() => updateQuantity(line.id, line.quantity - 1)}
                            className="text-xs text-neutral-500 hover:text-neutral-900"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-mono text-neutral-900 font-medium">
                            {line.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(line.id, line.quantity + 1)}
                            disabled={line.quantity >= maxStock}
                            className="text-xs text-neutral-500 hover:text-neutral-900 disabled:opacity-30"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          id={`remove-line-${line.id}`}
                          onClick={() => removeItem(line.id)}
                          className="text-[11px] font-mono text-neutral-400 hover:text-rose-600 transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Promo Code Input */}
              <div className="pt-1">
                <form onSubmit={handleApplyPromo} className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                      <input
                        type="text"
                        placeholder="PROMO CODE"
                        value={promoCodeInput}
                        onChange={(e) => setPromoCodeInput(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 text-xs font-mono uppercase rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 focus:bg-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-mono font-semibold rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 border border-neutral-200 transition-colors"
                    >
                      Apply
                    </button>
                  </div>

                  {promoError && <p className="text-[11px] text-rose-600">{promoError}</p>}

                  {cart.discountCodes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {cart.discountCodes.map((d) => (
                        <span
                          key={d.code}
                          className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-mono bg-neutral-100 text-neutral-800 border border-neutral-200"
                        >
                          <Sparkles className="w-3 h-3 text-neutral-700" />
                          <span>{d.code} (-{d.percentage || 10}%)</span>
                          <button
                            type="button"
                            onClick={() => removeDiscount(d.code)}
                            className="hover:text-rose-600 ml-1"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </form>
              </div>

              {/* Order Gift Note Toggle */}
              <div>
                {!showNoteField ? (
                  <button
                    onClick={() => setShowNoteField(true)}
                    className="text-xs text-neutral-500 hover:text-neutral-800 flex items-center space-x-1.5"
                  >
                    <Gift className="w-3.5 h-3.5 text-neutral-600" />
                    <span>Add order note or instructions</span>
                  </button>
                ) : (
                  <div className="space-y-1">
                    <textarea
                      rows={2}
                      placeholder="Special delivery instructions..."
                      value={cart.note || ''}
                      onChange={(e) => setNote(e.target.value)}
                      className="w-full p-2.5 text-xs rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 focus:bg-white"
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-16">
              <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <p className="text-base font-semibold text-neutral-900">Your bag is empty</p>
              <p className="text-xs text-neutral-500">Discover our collection of essential items</p>
              <button
                onClick={() => setIsCartDrawerOpen(false)}
                className="px-5 py-2 rounded-full bg-neutral-900 text-white font-medium text-xs uppercase tracking-wider hover:bg-neutral-800 transition-colors"
              >
                Browse Catalog
              </button>
            </div>
          )}
        </div>

        {/* Footer & Checkout Call-to-Action */}
        {cart.lines.length > 0 && (
          <div className="border-t border-neutral-200 pt-4 mt-3 space-y-2.5">
            <div className="flex justify-between text-xs text-neutral-500">
              <span>Subtotal:</span>
              <span className="font-semibold text-neutral-900 font-mono">
                {formatMoney(cart.cost.subtotalAmount.amount)}
              </span>
            </div>

            {totalSavingsUSD > 0 && (
              <div className="flex justify-between text-xs text-emerald-600">
                <span>Promotional Discount:</span>
                <span>-{formatMoney(totalSavingsUSD)}</span>
              </div>
            )}

            <div className="flex justify-between text-xs text-neutral-500">
              <span>Estimated Courier:</span>
              <span className="text-neutral-900 font-medium">
                {freeShippingProgress.eligible ? 'Free' : formatMoney(12)}
              </span>
            </div>

            <div className="flex justify-between text-sm font-bold border-t border-neutral-100 pt-2.5 text-neutral-900">
              <span>Total:</span>
              <span className="font-mono text-base">
                {formatMoney(
                  parseFloat(cart.cost.totalAmount.amount) +
                    (freeShippingProgress.eligible ? 0 : 12)
                )}
              </span>
            </div>

            <button
              id="proceed-to-checkout-btn"
              onClick={onProceedToCheckout}
              disabled={isCheckingOut}
              className="w-full bg-neutral-900 hover:bg-neutral-800 text-white py-3.5 rounded-xl font-medium text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all active:scale-98 shadow-sm"
            >
              {isCheckingOut ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center justify-center space-x-1.5 text-[11px] text-neutral-400 pt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-neutral-600" />
              <span>Shopify Storefront 256-bit Encrypted Checkout</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
