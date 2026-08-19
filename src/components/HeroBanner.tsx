import React from 'react';
import { ArrowRight, Zap, ShieldCheck, Globe, Layers, ArrowUpRight } from 'lucide-react';
import { useStoreConfig } from '../context/StoreConfigContext';

interface HeroBannerProps {
  onExploreClick: () => void;
  onSelectCategory: (category: string) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onExploreClick, onSelectCategory }) => {
  const { setIsInspectorOpen } = useStoreConfig();

  return (
    <section id="hero-banner" className="relative bg-white text-neutral-900 border-b border-neutral-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Minimal Headline & Manifesto */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-mono bg-neutral-100 text-neutral-600 border border-neutral-200">
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-900"></span>
              <span className="tracking-wider uppercase">SPRING / SUMMER EDITION</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-900 leading-[1.1]">
              Essential Objects. <br />
              <span className="text-neutral-400 font-normal">
                Minimal Design. Maximum Quality.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-neutral-600 max-w-xl font-light leading-relaxed">
              Engineered with premium materials and built on the Shopify Storefront GraphQL API. Instant variant switches, real-time optimistic cart mutations, and frictionless checkout.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                id="hero-shop-collection-btn"
                onClick={onExploreClick}
                className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white font-medium text-sm transition-all active:scale-95 group shadow-sm"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                id="hero-graphql-inspector-btn"
                onClick={() => setIsInspectorOpen(true)}
                className="inline-flex items-center space-x-2 px-5 py-3.5 rounded-full bg-neutral-50 hover:bg-neutral-100 text-neutral-700 font-mono text-xs border border-neutral-200 transition-colors"
              >
                <Layers className="w-4 h-4 text-neutral-600" />
                <span>GraphQL API Console</span>
              </button>
            </div>

            {/* Performance Indicators */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-neutral-100 text-xs font-mono text-neutral-500">
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-neutral-800 flex-shrink-0" />
                <span>&lt;40ms Response</span>
              </div>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-neutral-800 flex-shrink-0" />
                <span>Shopify 2024-07</span>
              </div>
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-neutral-800 flex-shrink-0" />
                <span>Multi-Currency</span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual Showcase */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden bg-neutral-50 border border-neutral-200/80 shadow-sm group">
              <img
                src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85"
                alt="Minimalist Chronograph"
                className="w-full h-[400px] sm:h-[460px] object-cover group-hover:scale-103 transition-transform duration-700 mix-blend-multiply opacity-95"
                referrerPolicy="no-referrer"
              />

              {/* Floating Product Spotlight Badge */}
              <div className="absolute bottom-5 left-5 right-5 p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-neutral-200/80 flex items-center justify-between shadow-lg">
                <div>
                  <div className="flex items-center space-x-2 mb-0.5">
                    <span className="text-[10px] font-mono text-neutral-500 uppercase font-semibold tracking-wider">
                      Signature Release
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[10px] font-mono text-neutral-400">In Stock</span>
                  </div>
                  <h4 className="text-sm font-semibold text-neutral-900">Series 01 Minimal Chronograph</h4>
                  <p className="text-xs text-neutral-500 font-mono">Grade-5 Titanium • Sapphire Glass</p>
                </div>
                <button
                  id="hero-featured-quick-btn"
                  onClick={() => onSelectCategory('accessories')}
                  className="p-2.5 rounded-full bg-neutral-900 text-white hover:bg-neutral-800 transition-colors shadow-sm"
                  aria-label="View featured watch"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
