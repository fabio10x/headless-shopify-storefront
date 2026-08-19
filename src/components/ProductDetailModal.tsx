import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  Check,
  ShoppingBag,
  Heart,
  Truck,
  RotateCcw,
  ShieldCheck,
  Code2,
  Plus,
  Minus,
  Zap,
} from 'lucide-react';
import { Product, ProductVariant } from '../types/shopify';
import { useStoreConfig } from '../context/StoreConfigContext';
import { useCart } from '../context/CartContext';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onSelectProduct,
}) => {
  const { formatMoney, isInWishlist, toggleWishlist, showToast } = useStoreConfig();
  const { addItem, createCheckoutSession } = useCart();

  if (!product) return null;

  // Variant selection state
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(product.variants[0]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [hasAdded, setHasAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'materials' | 'shipping' | 'graphql'>('details');

  // Review submission state
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [reviewsList, setReviewsList] = useState(product.reviews);

  // Sync selected variant when product changes
  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0]);
      setSelectedImageIndex(0);
      setQuantity(1);
      setReviewsList(product.reviews);
      setIsWritingReview(false);
    }
  }, [product]);

  const handleOptionSelect = (optionName: string, value: string) => {
    const currentOptions = [...selectedVariant.selectedOptions];
    const optionIndex = currentOptions.findIndex((o) => o.name === optionName);

    if (optionIndex > -1) {
      currentOptions[optionIndex] = { name: optionName, value };
    } else {
      currentOptions.push({ name: optionName, value });
    }

    const matched = product.variants.find((v) =>
      currentOptions.every((opt) =>
        v.selectedOptions.some((vOpt) => vOpt.name === opt.name && vOpt.value === opt.value)
      )
    );

    if (matched) {
      setSelectedVariant(matched);
      if (matched.image) {
        const imgIndex = product.images.findIndex((img) => img.url === matched.image?.url);
        if (imgIndex > -1) setSelectedImageIndex(imgIndex);
      }
    } else {
      const partial = product.variants.find((v) =>
        v.selectedOptions.some((vOpt) => vOpt.name === optionName && vOpt.value === value)
      );
      if (partial) setSelectedVariant(partial);
    }
  };

  const handleAddToCart = async () => {
    if (isAdding) return;
    setIsAdding(true);
    await addItem(selectedVariant, product, quantity, { openDrawer: true, notify: true });
    setIsAdding(false);
    setHasAdded(true);
    setTimeout(() => setHasAdded(false), 2000);
  };

  const handleExpressBuy = async () => {
    await addItem(selectedVariant, product, quantity, { openDrawer: false, notify: false });
    const url = await createCheckoutSession();
    if (url) {
      window.open(url, '_blank');
    }
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewAuthor.trim() || !newReviewComment.trim()) return;

    const newRev = {
      id: `rev-${Date.now()}`,
      author: newReviewAuthor,
      title: newReviewTitle || 'Customer Review',
      comment: newReviewComment,
      rating: newReviewRating,
      date: new Date().toISOString().split('T')[0],
      verified: true,
    };

    setReviewsList([newRev, ...reviewsList]);
    setIsWritingReview(false);
    setNewReviewAuthor('');
    setNewReviewTitle('');
    setNewReviewComment('');
    showToast({
      type: 'success',
      title: 'Review Submitted',
      message: 'Thank you for your feedback.',
    });
  };

  const isWishlisted = isInWishlist(product.id);
  const currentPrice = selectedVariant.price.amount;
  const comparePrice = selectedVariant.compareAtPrice?.amount;
  const hasDiscount = Boolean(comparePrice && parseFloat(comparePrice) > parseFloat(currentPrice));
  const maxStock = selectedVariant.quantityAvailable || 10;

  const shopifyGraphQLQuery = `
# Shopify Storefront API GraphQL (2024-07)
query GetProductByHandle($handle: String!) {
  productByHandle(handle: "${product.handle}") {
    id
    title
    handle
    vendor
    availableForSale: ${product.availableForSale}
    priceRange {
      minVariantPrice {
        amount: "${product.priceRange.minVariantPrice.amount}"
        currencyCode: USD
      }
    }
    variants(first: 10) {
      edges {
        node {
          id: "${selectedVariant.id}"
          title: "${selectedVariant.title}"
          quantityAvailable: ${selectedVariant.quantityAvailable}
        }
      }
    }
  }
}`.trim();

  return (
    <div
      id="product-detail-modal-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        id="product-detail-modal-content"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-white text-neutral-900 rounded-3xl border border-neutral-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col font-sans"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-neutral-50/50">
          <div className="flex items-center space-x-2 text-xs font-mono">
            <span className="text-neutral-500">{product.vendor}</span>
            <span className="text-neutral-300">/</span>
            <span className="text-neutral-800 uppercase">{product.category}</span>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => toggleWishlist(product.id)}
              className={`p-2 rounded-full border transition-colors ${
                isWishlisted
                  ? 'bg-neutral-900 text-white border-neutral-900'
                  : 'bg-white text-neutral-500 hover:text-neutral-900 border-neutral-200'
              }`}
              aria-label="Wishlist"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>

            <button
              id="close-pdp-modal-btn"
              onClick={onClose}
              className="p-2 text-neutral-500 hover:text-neutral-900 bg-white hover:bg-neutral-100 border border-neutral-200 rounded-full transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
            {/* Gallery */}
            <div className="md:col-span-6 space-y-3">
              <div className="aspect-[4/5] w-full rounded-2xl overflow-hidden bg-neutral-50 border border-neutral-200 relative">
                <img
                  src={product.images[selectedImageIndex]?.url || product.featuredImage.url}
                  alt={product.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                {product.badge && (
                  <span className="absolute top-4 left-4 bg-white/90 text-neutral-800 border border-neutral-200 px-3 py-1 rounded text-[10px] font-mono font-medium uppercase tracking-wider backdrop-blur-sm shadow-xs">
                    {product.badge}
                  </span>
                )}
              </div>

              {product.images.length > 1 && (
                <div className="flex items-center space-x-2.5 overflow-x-auto">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`w-16 h-16 rounded-xl overflow-hidden bg-neutral-50 border transition-all flex-shrink-0 ${
                        selectedImageIndex === idx
                          ? 'border-neutral-900 ring-1 ring-neutral-900'
                          : 'border-neutral-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img.url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details & Variant Selectors */}
            <div className="md:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
                    {product.title}
                  </h2>
                  <div className="flex items-center space-x-2 text-xs font-mono text-neutral-500 mt-2">
                    <div className="flex items-center text-neutral-800">
                      <Star className="w-3.5 h-3.5 fill-current" />
                    </div>
                    <span className="font-semibold text-neutral-900">{product.rating}</span>
                    <span>•</span>
                    <span>{reviewsList.length} verified ratings</span>
                  </div>
                </div>

                <div className="flex items-baseline space-x-3 pt-1">
                  <span className="text-2xl font-bold text-neutral-900 font-mono">
                    {formatMoney(currentPrice)}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-neutral-400 line-through font-mono">
                      {formatMoney(comparePrice!)}
                    </span>
                  )}
                </div>

                <p className="text-xs text-neutral-600 leading-relaxed font-light">
                  {product.description}
                </p>

                {/* Variant Options */}
                <div className="space-y-4 pt-3 border-t border-neutral-100">
                  {product.options.map((option) => (
                    <div key={option.id} className="space-y-2">
                      <label className="text-xs font-mono uppercase tracking-wider text-neutral-500 font-medium block">
                        {option.name}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {option.values.map((val) => {
                          const isSelected = selectedVariant.selectedOptions.some(
                            (o) => o.name === option.name && o.value === val
                          );
                          return (
                            <button
                              key={val}
                              onClick={() => handleOptionSelect(option.name, val)}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition-all ${
                                isSelected
                              ? 'bg-neutral-900 text-white font-medium shadow-xs'
                              : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
                              }`}
                            >
                              {val}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {/* Quantity */}
                  <div className="space-y-2 pt-1">
                    <label className="text-xs font-mono uppercase tracking-wider text-neutral-500 font-medium block">
                      Quantity
                    </label>
                    <div className="inline-flex items-center border border-neutral-200 bg-neutral-50 rounded-lg p-0.5">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="p-1.5 text-neutral-500 hover:text-neutral-900 disabled:opacity-30"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center text-xs font-mono font-medium text-neutral-900">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(Math.min(maxStock, quantity + 1))}
                        disabled={quantity >= maxStock}
                        className="p-1.5 text-neutral-500 hover:text-neutral-900 disabled:opacity-30"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-4">
                <button
                  id="pdp-add-to-cart-btn"
                  onClick={handleAddToCart}
                  disabled={!selectedVariant.availableForSale || isAdding}
                  className={`w-full py-3.5 px-6 rounded-xl font-medium font-mono text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-sm ${
                    hasAdded
                      ? 'bg-emerald-600 text-white'
                      : 'bg-neutral-900 text-white hover:bg-neutral-800'
                  }`}
                >
                  {hasAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Bag</span>
                    </>
                  ) : isAdding ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Bag • {formatMoney(parseFloat(currentPrice) * quantity)}</span>
                    </>
                  )}
                </button>

                <button
                  id="pdp-buy-now-btn"
                  onClick={handleExpressBuy}
                  disabled={!selectedVariant.availableForSale}
                  className="w-full py-3 px-6 rounded-xl font-mono text-xs bg-neutral-100 text-neutral-800 hover:bg-neutral-200 border border-neutral-200 flex items-center justify-center space-x-2 transition-colors"
                >
                  <Zap className="w-3.5 h-3.5 text-neutral-700" />
                  <span>Express Checkout (Shop Pay)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Accordion Tabs */}
          <div className="border-t border-neutral-200 pt-6">
            <div className="flex items-center space-x-6 border-b border-neutral-200 pb-2 text-xs font-mono">
              <button
                onClick={() => setActiveTab('details')}
                className={`pb-2 transition-colors uppercase tracking-wider ${
                  activeTab === 'details'
                    ? 'border-b-2 border-neutral-900 text-neutral-900 font-semibold'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                Specifications
              </button>
              <button
                onClick={() => setActiveTab('materials')}
                className={`pb-2 transition-colors uppercase tracking-wider ${
                  activeTab === 'materials'
                    ? 'border-b-2 border-neutral-900 text-neutral-900 font-semibold'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                Materials & Care
              </button>
              <button
                onClick={() => setActiveTab('shipping')}
                className={`pb-2 transition-colors uppercase tracking-wider ${
                  activeTab === 'shipping'
                    ? 'border-b-2 border-neutral-900 text-neutral-900 font-semibold'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                Shipping & Returns
              </button>
              <button
                onClick={() => setActiveTab('graphql')}
                className={`pb-2 transition-colors flex items-center space-x-1 uppercase tracking-wider ${
                  activeTab === 'graphql'
                    ? 'border-b-2 border-neutral-900 text-neutral-900 font-semibold'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                <Code2 className="w-3.5 h-3.5 text-neutral-600" />
                <span>Shopify GraphQL</span>
              </button>
            </div>

            <div className="pt-4 text-xs text-neutral-600 leading-relaxed font-light">
              {activeTab === 'details' && (
                <div className="space-y-2">
                  <p>{product.description}</p>
                  {product.details.dimensions && (
                    <p className="font-mono text-neutral-500">
                      <strong>Dimensions:</strong> {product.details.dimensions}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'materials' && (
                <div className="space-y-2">
                  <p><strong>Composition:</strong> {product.details.materials}</p>
                  <p><strong>Care:</strong> {product.details.care}</p>
                  <p><strong>Origin:</strong> {product.details.origin}</p>
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-1.5 font-mono">
                  <p>• Complimentary express shipping on all orders over $150.</p>
                  <p>• Hassle-free 30-day return policy.</p>
                </div>
              )}

              {activeTab === 'graphql' && (
                <pre className="p-4 rounded-xl bg-neutral-900 text-neutral-100 font-mono text-[11px] border border-neutral-800 overflow-x-auto">
                  {shopifyGraphQLQuery}
                </pre>
              )}
            </div>
          </div>

          {/* Reviews Breakdown */}
          <div className="border-t border-neutral-200 pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-neutral-900">
                Customer Reviews ({reviewsList.length})
              </h4>
              {!isWritingReview && (
                <button
                  onClick={() => setIsWritingReview(true)}
                  className="text-xs font-mono text-neutral-600 hover:text-neutral-900 hover:underline"
                >
                  Write a review
                </button>
              )}
            </div>

            {isWritingReview && (
              <form onSubmit={handleAddReview} className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={newReviewAuthor}
                  onChange={(e) => setNewReviewAuthor(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-lg bg-white border border-neutral-300 text-neutral-900"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Your review comments..."
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-lg bg-white border border-neutral-300 text-neutral-900"
                />
                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsWritingReview(false)}
                    className="px-3 py-1.5 text-xs font-mono text-neutral-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-mono font-medium bg-neutral-900 text-white rounded-lg"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {reviewsList.slice(0, 4).map((rev) => (
                <div key={rev.id} className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200/80 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-neutral-900 font-mono">{rev.author}</span>
                    <span className="text-[10px] text-neutral-400 font-mono">{rev.date}</span>
                  </div>
                  <p className="text-neutral-600 font-light">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
