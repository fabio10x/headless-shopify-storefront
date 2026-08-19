import React, { useState } from 'react';
import { Heart, Eye, ShoppingBag, Check, Star } from 'lucide-react';
import { Product, ProductVariant } from '../types/shopify';
import { useStoreConfig } from '../context/StoreConfigContext';
import { useCart } from '../context/CartContext';

interface ProductCardProps {
  product: Product;
  onOpenDetail: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onOpenDetail }) => {
  const { formatMoney, isInWishlist, toggleWishlist, setQuickViewProduct } = useStoreConfig();
  const { addItem } = useCart();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(product.variants[0]);
  const [isHovered, setIsHovered] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [hasAdded, setHasAdded] = useState(false);

  const isWishlisted = isInWishlist(product.id);
  const currentPrice = selectedVariant?.price?.amount || product.priceRange.minVariantPrice.amount;
  const comparePrice = selectedVariant?.compareAtPrice?.amount || product.compareAtPriceRange?.minVariantPrice?.amount;

  const hasDiscount = Boolean(comparePrice && parseFloat(comparePrice) > parseFloat(currentPrice));
  const discountPercent = hasDiscount
    ? Math.round(((parseFloat(comparePrice!) - parseFloat(currentPrice)) / parseFloat(comparePrice!)) * 100)
    : 0;

  // Secondary hover image
  const displayImage = selectedVariant.image?.url || product.featuredImage.url;
  const hoverImage = product.images[1]?.url || displayImage;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAdding) return;

    setIsAdding(true);
    await addItem(selectedVariant, product, 1, { openDrawer: true, notify: true });
    setIsAdding(false);
    setHasAdded(true);
    setTimeout(() => setHasAdded(false), 2000);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  const isLowStock = selectedVariant.quantityAvailable <= 5 && selectedVariant.quantityAvailable > 0;

  return (
    <div
      id={`product-card-${product.handle}`}
      onClick={() => onOpenDetail(product)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col bg-white border border-neutral-200 rounded-2xl overflow-hidden hover:border-neutral-400 hover:shadow-md transition-all duration-300 cursor-pointer"
    >
      {/* Product Image Container */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-50">
        <img
          src={isHovered ? hoverImage : displayImage}
          alt={product.title}
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-103"
          loading="lazy"
          referrerPolicy="no-referrer"
        />

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.badge && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-mono font-medium uppercase tracking-wider bg-white/90 text-neutral-800 border border-neutral-200/80 backdrop-blur-sm shadow-xs">
              {product.badge}
            </span>
          )}
          {hasDiscount && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-neutral-900 text-white">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          id={`wishlist-btn-${product.id}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-all z-10 ${
            isWishlisted
              ? 'bg-neutral-900 text-white shadow-sm'
              : 'bg-white/90 text-neutral-600 hover:text-neutral-900 border border-neutral-200/80 shadow-xs'
          }`}
          aria-label="Toggle Wishlist"
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Action Dock (Slide up on hover) */}
        <div className="absolute inset-x-3 bottom-3 hidden sm:flex items-center gap-2 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 z-10">
          <button
            id={`quick-view-btn-${product.handle}`}
            onClick={handleQuickView}
            className="flex-1 inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-white/95 text-neutral-800 hover:bg-white text-xs font-medium backdrop-blur-sm border border-neutral-200 shadow-sm transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-neutral-600" />
            <span>Quick View</span>
          </button>

          <button
            id={`quick-add-btn-${product.handle}`}
            onClick={handleQuickAdd}
            disabled={!product.availableForSale || isAdding}
            className={`flex-1 inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl text-xs font-medium shadow-sm transition-all ${
              hasAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-neutral-900 text-white hover:bg-neutral-800'
            }`}
          >
            {hasAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : isAdding ? (
              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3 bg-white">
        <div>
          {/* Vendor & Category tag */}
          <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 mb-1">
            <span>{product.vendor}</span>
            <span className="uppercase">{product.category}</span>
          </div>

          {/* Product Title */}
          <h3 className="font-semibold text-sm text-neutral-900 line-clamp-1 group-hover:text-neutral-600 transition-colors">
            {product.title}
          </h3>

          {/* Rating */}
          <div className="flex items-center space-x-1 mt-1">
            <div className="flex items-center text-neutral-800">
              <Star className="w-3 h-3 fill-current" />
            </div>
            <span className="text-xs font-medium text-neutral-700">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-[11px] text-neutral-400">
              ({product.reviewsCount})
            </span>
          </div>
        </div>

        {/* Color Swatch Dots Preview */}
        {product.options.find((o) => o.name.toLowerCase().includes('color') || o.name.toLowerCase().includes('finish') || o.name.toLowerCase().includes('timber')) && (
          <div className="flex items-center space-x-1.5 pt-0.5">
            {product.variants.slice(0, 4).map((variant) => {
              const isSelected = selectedVariant.id === variant.id;
              return (
                <button
                  key={variant.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedVariant(variant);
                  }}
                  title={variant.title}
                  className={`w-3.5 h-3.5 rounded-full border transition-all ${
                    isSelected
                      ? 'ring-2 ring-neutral-900 scale-110 border-white'
                      : 'border-neutral-300 hover:scale-110 opacity-80 hover:opacity-100'
                  } ${
                    variant.title.toLowerCase().includes('black') || variant.title.toLowerCase().includes('onyx') || variant.title.toLowerCase().includes('stealth')
                      ? 'bg-neutral-900'
                      : variant.title.toLowerCase().includes('slate') || variant.title.toLowerCase().includes('charcoal')
                      ? 'bg-neutral-500'
                      : variant.title.toLowerCase().includes('bone') || variant.title.toLowerCase().includes('white') || variant.title.toLowerCase().includes('cream') || variant.title.toLowerCase().includes('chalk')
                      ? 'bg-neutral-100 border-neutral-300'
                      : variant.title.toLowerCase().includes('crimson') || variant.title.toLowerCase().includes('red')
                      ? 'bg-rose-700'
                      : variant.title.toLowerCase().includes('walnut') || variant.title.toLowerCase().includes('brown')
                      ? 'bg-amber-900'
                      : 'bg-emerald-800'
                  }`}
                  aria-label={`Select ${variant.title}`}
                />
              );
            })}
            {product.variants.length > 4 && (
              <span className="text-[10px] text-neutral-400 font-mono">
                +{product.variants.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Price & Stock Indicator Row */}
        <div className="flex items-center justify-between pt-3 border-t border-neutral-100">
          <div className="flex items-baseline space-x-2">
            <span className="text-sm font-bold text-neutral-900 font-mono">
              {formatMoney(currentPrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-neutral-400 line-through font-mono">
                {formatMoney(comparePrice!)}
              </span>
            )}
          </div>

          {/* Stock state */}
          <div>
            {isLowStock ? (
              <span className="text-[10px] font-mono font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                Low stock
              </span>
            ) : product.availableForSale ? (
              <span className="text-[10px] font-mono font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                In stock
              </span>
            ) : (
              <span className="text-[10px] font-mono font-medium text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded">
                Sold out
              </span>
            )}
          </div>
        </div>

        {/* Mobile Quick Add Button */}
        <button
          id={`mobile-quick-add-${product.handle}`}
          onClick={handleQuickAdd}
          disabled={!product.availableForSale || isAdding}
          className="sm:hidden w-full mt-1 py-2 px-3 rounded-xl bg-neutral-900 text-white text-xs font-medium flex items-center justify-center space-x-1.5 active:scale-98 transition-transform"
        >
          {hasAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add to Bag</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
