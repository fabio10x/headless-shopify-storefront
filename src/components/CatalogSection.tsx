import React, { useState, useMemo } from 'react';
import {
  SlidersHorizontal,
  Grid2X2,
  Grid3X3,
  LayoutGrid,
  X,
  Search,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';
import { Product, Collection, SortOption, FilterState } from '../types/shopify';
import { ProductCard } from './ProductCard';
import { useStoreConfig } from '../context/StoreConfigContext';

interface CatalogSectionProps {
  products: Product[];
  collections: Collection[];
  activeCollection: string;
  onSelectCollection: (handle: string) => void;
  onOpenDetail: (product: Product) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  collections,
  activeCollection,
  onSelectCollection,
  onOpenDetail,
}) => {
  const { formatMoney } = useStoreConfig();

  // Filter & Layout states
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(3);

  const [filters, setFilters] = useState<FilterState>({
    category: activeCollection === 'all-products' ? 'all' : activeCollection,
    minPrice: 0,
    maxPrice: 600,
    inStockOnly: false,
    selectedColors: [],
    selectedSizes: [],
    searchQuery: '',
    sortBy: 'featured',
  });

  // Extract unique available filter options from catalog
  const availableColors = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      p.options.forEach((opt) => {
        if (
          opt.name.toLowerCase().includes('color') ||
          opt.name.toLowerCase().includes('timber') ||
          opt.name.toLowerCase().includes('finish')
        ) {
          opt.values.forEach((v) => set.add(v));
        }
      });
    });
    return Array.from(set);
  }, [products]);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      p.options.forEach((opt) => {
        if (opt.name.toLowerCase().includes('size') || opt.name.toLowerCase().includes('strap')) {
          opt.values.forEach((v) => set.add(v));
        }
      });
    });
    return Array.from(set);
  }, [products]);

  // Handle active filter changes
  const resetFilters = () => {
    setFilters({
      category: 'all',
      minPrice: 0,
      maxPrice: 600,
      inStockOnly: false,
      selectedColors: [],
      selectedSizes: [],
      searchQuery: '',
      sortBy: 'featured',
    });
    onSelectCollection('all-products');
  };

  const hasActiveFilters =
    filters.minPrice > 0 ||
    filters.maxPrice < 600 ||
    filters.inStockOnly ||
    filters.selectedColors.length > 0 ||
    filters.selectedSizes.length > 0 ||
    filters.searchQuery.trim().length > 0 ||
    activeCollection !== 'all-products';

  // Filter & Sort computation
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Collection filter
        if (activeCollection !== 'all-products' && !p.collections.includes(activeCollection)) {
          return false;
        }

        // Search query
        if (filters.searchQuery.trim()) {
          const q = filters.searchQuery.toLowerCase();
          const matches =
            p.title.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.vendor.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q));
          if (!matches) return false;
        }

        // Price filter
        const minPrice = parseFloat(p.priceRange.minVariantPrice.amount);
        if (minPrice < filters.minPrice || minPrice > filters.maxPrice) {
          return false;
        }

        // In stock
        if (filters.inStockOnly && !p.availableForSale) {
          return false;
        }

        // Color filter
        if (filters.selectedColors.length > 0) {
          const hasColor = p.variants.some((v) =>
            v.selectedOptions.some(
              (o) =>
                (o.name.toLowerCase().includes('color') ||
                  o.name.toLowerCase().includes('timber') ||
                  o.name.toLowerCase().includes('finish')) &&
                filters.selectedColors.includes(o.value)
            )
          );
          if (!hasColor) return false;
        }

        // Size filter
        if (filters.selectedSizes.length > 0) {
          const hasSize = p.variants.some((v) =>
            v.selectedOptions.some(
              (o) =>
                (o.name.toLowerCase().includes('size') || o.name.toLowerCase().includes('strap')) &&
                filters.selectedSizes.includes(o.value)
            )
          );
          if (!hasSize) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = parseFloat(a.priceRange.minVariantPrice.amount);
        const priceB = parseFloat(b.priceRange.minVariantPrice.amount);

        switch (filters.sortBy) {
          case 'price-asc':
            return priceA - priceB;
          case 'price-desc':
            return priceB - priceA;
          case 'rating-desc':
            return b.rating - a.rating;
          case 'title-asc':
            return a.title.localeCompare(b.title);
          case 'title-desc':
            return b.title.localeCompare(a.title);
          case 'newest':
            return (b.badge === 'New Drop' ? 1 : 0) - (a.badge === 'New Drop' ? 1 : 0);
          case 'featured':
          default:
            return 0;
        }
      });
  }, [products, activeCollection, filters]);

  const toggleColor = (color: string) => {
    setFilters((prev) => ({
      ...prev,
      selectedColors: prev.selectedColors.includes(color)
        ? prev.selectedColors.filter((c) => c !== color)
        : [...prev.selectedColors, color],
    }));
  };

  const toggleSize = (size: string) => {
    setFilters((prev) => ({
      ...prev,
      selectedSizes: prev.selectedSizes.includes(size)
        ? prev.selectedSizes.filter((s) => s !== size)
        : [...prev.selectedSizes, size],
    }));
  };

  return (
    <section id="catalog-section" className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Clean Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-neutral-200">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
            Curated Catalog
          </h2>
          <p className="text-sm text-neutral-500 mt-1">
            Showing {filteredProducts.length} essentials
          </p>
        </div>

        {/* Collection Pill Bar */}
        <div id="collection-tabs" className="flex items-center space-x-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          {collections.map((col) => {
            const isActive = activeCollection === col.handle;
            return (
              <button
                key={col.id}
                id={`tab-${col.handle}`}
                onClick={() => onSelectCollection(col.handle)}
                className={`px-4 py-2 text-xs font-medium uppercase tracking-wider rounded-full transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-neutral-900 text-white font-semibold shadow-xs'
                    : 'bg-neutral-50 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 border border-neutral-200'
                }`}
              >
                {col.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Control Bar: Filters, Search, Sorter */}
      <div className="py-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3 flex-1 min-w-[260px]">
          <button
            id="filter-drawer-toggle-btn"
            onClick={() => setIsFilterDrawerOpen(!isFilterDrawerOpen)}
            className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full text-xs uppercase tracking-wider border transition-all ${
              isFilterDrawerOpen || hasActiveFilters
                ? 'bg-neutral-900 text-white border-neutral-900 font-semibold'
                : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
            )}
          </button>

          {/* Inline Filter Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              id="catalog-inline-search-input"
              type="text"
              placeholder="Search products..."
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              className="w-full pl-9 pr-8 py-2 text-xs rounded-full bg-neutral-50 border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 focus:bg-white"
            />
            {filters.searchQuery && (
              <button
                onClick={() => setFilters({ ...filters, searchQuery: '' })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right Sorter and Layout Controls */}
        <div className="flex items-center space-x-3">
          <label className="hidden sm:inline-flex items-center space-x-2 text-xs font-mono text-neutral-600 cursor-pointer select-none">
            <input
              id="in-stock-checkbox"
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={(e) => setFilters({ ...filters, inStockOnly: e.target.checked })}
              className="w-4 h-4 rounded text-neutral-900 bg-white border-neutral-300 cursor-pointer focus:ring-0"
            />
            <span>In stock only</span>
          </label>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              id="catalog-sort-select"
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as SortOption })}
              className="appearance-none text-xs font-mono text-neutral-700 bg-neutral-50 pl-3 pr-8 py-2 rounded-full border border-neutral-200 hover:bg-neutral-100 cursor-pointer focus:outline-none focus:border-neutral-900"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Top Rated</option>
              <option value="newest">New Releases</option>
              <option value="title-asc">Alphabetical (A–Z)</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400" />
          </div>

          {/* Grid Layout Switcher */}
          <div className="hidden lg:flex items-center p-1 bg-neutral-100 rounded-full border border-neutral-200">
            <button
              onClick={() => setGridCols(2)}
              className={`p-1.5 rounded-full transition-colors ${
                gridCols === 2
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-400 hover:text-neutral-700'
              }`}
              title="2 Columns"
            >
              <Grid2X2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setGridCols(3)}
              className={`p-1.5 rounded-full transition-colors ${
                gridCols === 3
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-400 hover:text-neutral-700'
              }`}
              title="3 Columns"
            >
              <Grid3X3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setGridCols(4)}
              className={`p-1.5 rounded-full transition-colors ${
                gridCols === 4
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-400 hover:text-neutral-700'
              }`}
              title="4 Columns"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {isFilterDrawerOpen && (
        <div
          id="expanded-filter-panel"
          className="p-6 mb-8 rounded-2xl bg-neutral-50 border border-neutral-200 animate-slide-down"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Price Range */}
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-700 mb-3 font-semibold">
                Price Cap (${filters.minPrice} – ${filters.maxPrice})
              </h3>
              <div className="space-y-3">
                <input
                  id="price-range-slider"
                  type="range"
                  min="0"
                  max="600"
                  step="10"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
                  className="w-full h-1 bg-neutral-300 rounded-full appearance-none cursor-pointer accent-neutral-900"
                />
                <div className="flex items-center justify-between text-xs font-mono text-neutral-500">
                  <span>{formatMoney(0)}</span>
                  <span>{formatMoney(filters.maxPrice)}</span>
                </div>
              </div>
            </div>

            {/* Colors */}
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-700 mb-3 font-semibold">
                Color / Finish ({filters.selectedColors.length})
              </h3>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {availableColors.map((color) => {
                  const isSelected = filters.selectedColors.includes(color);
                  return (
                    <button
                      key={color}
                      onClick={() => toggleColor(color)}
                      className={`px-3 py-1 rounded-md text-xs font-mono transition-all ${
                        isSelected
                          ? 'bg-neutral-900 text-white font-medium shadow-xs'
                          : 'bg-white text-neutral-700 hover:bg-neutral-200/60 border border-neutral-200'
                      }`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sizes */}
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-700 mb-3 font-semibold">
                Size / Variant ({filters.selectedSizes.length})
              </h3>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {availableSizes.map((size) => {
                  const isSelected = filters.selectedSizes.includes(size);
                  return (
                    <button
                      key={size}
                      onClick={() => toggleSize(size)}
                      className={`px-3 py-1 rounded-md text-xs font-mono transition-all ${
                        isSelected
                          ? 'bg-neutral-900 text-white font-medium shadow-xs'
                          : 'bg-white text-neutral-700 hover:bg-neutral-200/60 border border-neutral-200'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reset */}
            <div className="flex flex-col justify-end">
              <button
                id="reset-all-filters-btn"
                onClick={resetFilters}
                className="w-full inline-flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-white text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 text-xs font-medium border border-neutral-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-neutral-500" />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Badges */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 mb-8 text-xs font-mono">
          <span className="text-neutral-400 uppercase tracking-wider">Active:</span>

          {activeCollection !== 'all-products' && (
            <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-800">
              <span>{activeCollection}</span>
              <button onClick={() => onSelectCollection('all-products')} className="hover:text-neutral-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.maxPrice < 600 && (
            <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-800">
              <span>Under {formatMoney(filters.maxPrice)}</span>
              <button onClick={() => setFilters({ ...filters, maxPrice: 600 })} className="hover:text-neutral-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.inStockOnly && (
            <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-800">
              <span>In Stock</span>
              <button onClick={() => setFilters({ ...filters, inStockOnly: false })} className="hover:text-neutral-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            onClick={resetFilters}
            className="text-xs text-neutral-500 hover:text-neutral-900 underline ml-2 font-mono"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div
          id="product-grid-container"
          className={`grid gap-6 sm:gap-8 ${
            gridCols === 2
              ? 'grid-cols-1 sm:grid-cols-2'
              : gridCols === 3
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
          }`}
        >
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenDetail={onOpenDetail}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div id="catalog-empty-state" className="text-center py-20 px-4 bg-neutral-50 rounded-3xl border border-neutral-200">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-neutral-200/80 flex items-center justify-center text-neutral-600">
            <Search className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold text-neutral-900">No Products Found</h3>
          <p className="text-xs text-neutral-500 font-mono max-w-sm mx-auto mt-1 mb-5">
            No items match the chosen filter criteria. Try clearing some filters.
          </p>
          <button
            id="empty-state-reset-btn"
            onClick={resetFilters}
            className="px-5 py-2 rounded-full bg-neutral-900 text-white font-medium text-xs uppercase tracking-wider"
          >
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );
};
