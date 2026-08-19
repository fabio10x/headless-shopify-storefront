import React from 'react';
import { ArrowRight, ShieldCheck, Zap, Globe } from 'lucide-react';
import { useStoreConfig } from '../context/StoreConfigContext';

interface FooterProps {
  onSelectCategory?: (category: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectCategory }) => {
  const { setIsInspectorOpen } = useStoreConfig();

  return (
    <footer id="site-footer" className="border-t border-neutral-200 bg-neutral-50 text-neutral-600 py-16 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Identity */}
          <div className="space-y-3">
            <h4 className="text-lg font-bold tracking-tight text-neutral-900 uppercase">
              MONO<span className="text-neutral-400 font-normal">STORE</span>
            </h4>
            <p className="text-xs text-neutral-500 leading-relaxed">
              High-performance headless e-commerce built on Shopify Storefront API GraphQL. Instant variant updates, optimistic cart interactions, and frictionless checkout.
            </p>
          </div>

          {/* Catalog Categories */}
          <div>
            <h5 className="text-xs font-mono uppercase tracking-wider text-neutral-900 mb-4 font-semibold">
              Collections
            </h5>
            <ul className="space-y-2 text-xs font-mono">
              <li>
                <button
                  onClick={() => onSelectCategory && onSelectCategory('apparel')}
                  className="hover:text-neutral-900 transition-colors"
                >
                  Apparel
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory && onSelectCategory('footwear')}
                  className="hover:text-neutral-900 transition-colors"
                >
                  Footwear
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory && onSelectCategory('tech')}
                  className="hover:text-neutral-900 transition-colors"
                >
                  Audio & Tech
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory && onSelectCategory('accessories')}
                  className="hover:text-neutral-900 transition-colors"
                >
                  Accessories
                </button>
              </li>
            </ul>
          </div>

          {/* Architecture */}
          <div>
            <h5 className="text-xs font-mono uppercase tracking-wider text-neutral-900 mb-4 font-semibold">
              Architecture
            </h5>
            <ul className="space-y-2 text-xs font-mono text-neutral-500">
              <li>Shopify GraphQL 2024-07</li>
              <li>Optimistic Cart State Engine</li>
              <li>Multi-Currency Formatting</li>
              <li>
                <button
                  onClick={() => setIsInspectorOpen(true)}
                  className="text-neutral-900 hover:underline flex items-center space-x-1"
                >
                  <span>GraphQL Telemetry</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter Subscribe */}
          <div>
            <h5 className="text-xs font-mono uppercase tracking-wider text-neutral-900 mb-4 font-semibold">
              Newsletter
            </h5>
            <p className="text-xs text-neutral-500 mb-3">
              Subscribe for new release previews and member discounts.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="space-y-2">
              <div className="flex items-center">
                <input
                  type="email"
                  placeholder="name@example.com"
                  className="w-full text-xs font-mono p-2.5 rounded-l-xl bg-white border border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-neutral-900 text-white font-medium font-mono text-xs rounded-r-xl hover:bg-neutral-800 transition-colors"
                >
                  Join
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="border-t border-neutral-200 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-neutral-400 gap-4">
          <div>© 2025 MONOSTORE. Powered by Shopify Storefront API.</div>
          <div className="flex items-center space-x-6">
            <span className="hover:text-neutral-600 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-neutral-600 cursor-pointer">Terms & Conditions</span>
            <span className="hover:text-neutral-600 cursor-pointer">Shopify Merchant Status</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
