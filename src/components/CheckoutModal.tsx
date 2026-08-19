import React, { useState } from 'react';
import {
  X,
  Lock,
  ExternalLink,
  CheckCircle2,
  CreditCard,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useCart } from '../context/CartContext';
import { useStoreConfig } from '../context/StoreConfigContext';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose }) => {
  const { cart, clearCart, freeShippingProgress } = useCart();
  const { formatMoney, showToast } = useStoreConfig();

  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');

  const [shippingInfo, setShippingInfo] = useState({
    email: 'customer@example.com',
    firstName: 'Alex',
    lastName: 'Morgan',
    address: '100 Broadway St',
    city: 'New York',
    state: 'NY',
    zip: '10001',
    paymentMethod: 'shop-pay',
  });

  if (!isOpen) return null;

  const totalAmount =
    parseFloat(cart.cost.totalAmount.amount) + (freeShippingProgress.eligible ? 0 : 12);

  const handleSimulatedPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    await new Promise((r) => setTimeout(r, 800));

    const generatedOrder = `ORD-${Date.now().toString().slice(-6)}`;
    const generatedTracking = `DHL-EXP-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    setOrderNumber(generatedOrder);
    setTrackingNumber(generatedTracking);
    setIsProcessing(false);
    setOrderComplete(true);

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (e) {
      console.log('Confetti trigger:', e);
    }

    clearCart();
    showToast({
      type: 'success',
      title: 'Order Confirmed',
      message: `Order #${generatedOrder} successfully dispatched.`,
    });
  };

  const handleRedirectShopify = () => {
    const fallbackUrl = `https://checkout.shopify.com/c/mock-${Date.now()}`;
    const url = cart.checkoutUrl || fallbackUrl;
    window.open(url, '_blank');
  };

  return (
    <div
      id="checkout-modal-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        id="checkout-modal-card"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl bg-white text-neutral-900 rounded-3xl border border-neutral-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col font-sans"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 bg-neutral-50/60 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-neutral-800" />
            <h3 className="text-sm font-semibold text-neutral-900 tracking-tight">
              Shopify Secure Checkout
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-900 bg-neutral-100 rounded-full"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 sm:p-7 space-y-6">
          {!orderComplete ? (
            <div className="space-y-5">
              {/* Official Shopify Web Checkout Mutation Card */}
              <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="text-[10px] font-mono text-neutral-500 uppercase font-semibold tracking-wider">
                    Shopify Mutation Payload
                  </div>
                  <h4 className="text-sm font-semibold text-neutral-900">Official Web Checkout URL</h4>
                  <p className="text-xs text-neutral-500">Redirects to official checkout.shopify.com</p>
                </div>
                <button
                  onClick={handleRedirectShopify}
                  className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-medium text-xs flex items-center space-x-1.5 transition-colors shadow-xs"
                >
                  <span>Launch</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Express Checkout Form */}
              <form onSubmit={handleSimulatedPayment} className="space-y-4">
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-2 font-medium">
                    Shipping Details
                  </h4>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="col-span-2">
                      <input
                        type="email"
                        required
                        placeholder="Email Address"
                        value={shippingInfo.email}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, email: e.target.value })}
                        className="w-full px-3.5 py-2 text-xs font-mono rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 focus:bg-white"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        required
                        placeholder="First Name"
                        value={shippingInfo.firstName}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, firstName: e.target.value })}
                        className="w-full px-3.5 py-2 text-xs font-mono rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 focus:bg-white"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        required
                        placeholder="Last Name"
                        value={shippingInfo.lastName}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, lastName: e.target.value })}
                        className="w-full px-3.5 py-2 text-xs font-mono rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 focus:bg-white"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="text"
                        required
                        placeholder="Street Address"
                        value={shippingInfo.address}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, address: e.target.value })}
                        className="w-full px-3.5 py-2 text-xs font-mono rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 focus:bg-white"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        required
                        placeholder="City"
                        value={shippingInfo.city}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
                        className="w-full px-3.5 py-2 text-xs font-mono rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 focus:bg-white"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        required
                        placeholder="Postal Code"
                        value={shippingInfo.zip}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, zip: e.target.value })}
                        className="w-full px-3.5 py-2 text-xs font-mono rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Selection */}
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-2 font-medium">
                    Payment Method
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setShippingInfo({ ...shippingInfo, paymentMethod: 'shop-pay' })}
                      className={`p-2.5 rounded-xl border text-xs font-mono font-medium flex items-center justify-center space-x-1.5 transition-all ${
                        shippingInfo.paymentMethod === 'shop-pay'
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Shop Pay</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShippingInfo({ ...shippingInfo, paymentMethod: 'apple-pay' })}
                      className={`p-2.5 rounded-xl border text-xs font-mono font-medium flex items-center justify-center space-x-1.5 transition-all ${
                        shippingInfo.paymentMethod === 'apple-pay'
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Apple Pay</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShippingInfo({ ...shippingInfo, paymentMethod: 'credit-card' })}
                      className={`p-2.5 rounded-xl border text-xs font-mono font-medium flex items-center justify-center space-x-1.5 transition-all ${
                        shippingInfo.paymentMethod === 'credit-card'
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Card</span>
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isProcessing || cart.lines.length === 0}
                    className="w-full py-3.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-medium font-mono text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-sm"
                  >
                    {isProcessing ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Pay {formatMoney(totalAmount)}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Completed */
            <div className="text-center py-8 space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-neutral-900">Order Confirmed</h3>
                <p className="text-xs text-neutral-500 font-mono mt-1">
                  Receipt sent to {shippingInfo.email}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 text-xs font-mono space-y-2 max-w-sm mx-auto text-left">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Order Reference:</span>
                  <span className="font-semibold text-neutral-900">{orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Tracking Number:</span>
                  <span className="text-neutral-900 font-semibold">{trackingNumber}</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-full bg-neutral-900 text-white font-medium text-xs uppercase tracking-wider hover:bg-neutral-800 transition-colors"
              >
                Back to Store
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
