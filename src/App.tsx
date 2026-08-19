import React, { useState } from 'react';
import { StoreConfigProvider, useStoreConfig } from './context/StoreConfigContext';
import { CartProvider, useCart } from './context/CartContext';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { CatalogSection } from './components/CatalogSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { SearchModal } from './components/SearchModal';
import { GraphQLInspector } from './components/GraphQLInspector';
import { WishlistDrawer } from './components/WishlistDrawer';
import { ToastContainer } from './components/ToastContainer';
import { Footer } from './components/Footer';
import { MOCK_PRODUCTS, MOCK_COLLECTIONS } from './data/mockProducts';
import { Product } from './types/shopify';

function StorefrontApp() {
  const {
    selectedProduct,
    setSelectedProduct,
    quickViewProduct,
    setQuickViewProduct,
  } = useStoreConfig();

  const [activeCollection, setActiveCollection] = useState('all-products');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const handleExploreClick = () => {
    const catalogEl = document.getElementById('catalog-section');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCategory = (category: string) => {
    setActiveCollection(category);
    const catalogEl = document.getElementById('catalog-section');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const activeModalProduct: Product | null = selectedProduct || quickViewProduct;

  const handleClosePDP = () => {
    setSelectedProduct(null);
    setQuickViewProduct(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900 selection:bg-neutral-900 selection:text-white font-sans">
      {/* Navigation Header */}
      <Header
        onSelectCategory={handleSelectCategory}
        selectedCategory={activeCollection}
      />

      {/* Hero Showcase Banner */}
      <main className="flex-1">
        <HeroBanner
          onExploreClick={handleExploreClick}
          onSelectCategory={handleSelectCategory}
        />

        {/* Dynamic Catalog, Instant Search & Attribute Filters */}
        <CatalogSection
          products={MOCK_PRODUCTS}
          collections={MOCK_COLLECTIONS}
          activeCollection={activeCollection}
          onSelectCollection={setActiveCollection}
          onOpenDetail={(product) => setSelectedProduct(product)}
        />
      </main>

      {/* Global Product Detail Modal (PDP) / Quick View */}
      <ProductDetailModal
        product={activeModalProduct}
        onClose={handleClosePDP}
        onSelectProduct={(product) => setSelectedProduct(product)}
      />

      {/* Slide-out Cart Drawer */}
      <CartDrawer onProceedToCheckout={() => setIsCheckoutOpen(true)} />

      {/* Checkout Session & Order Confirmation */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />

      {/* Instant Search Command Palette (Cmd+K) */}
      <SearchModal onSelectProduct={(product) => setSelectedProduct(product)} />

      {/* Wishlist Drawer */}
      <WishlistDrawer />

      {/* Shopify Storefront GraphQL Inspector */}
      <GraphQLInspector />

      {/* Global Toast Notifications */}
      <ToastContainer />

      {/* Brand Footer */}
      <Footer onSelectCategory={handleSelectCategory} />
    </div>
  );
}

export default function App() {
  return (
    <StoreConfigProvider>
      <CartProvider>
        <StorefrontApp />
      </CartProvider>
    </StoreConfigProvider>
  );
}
