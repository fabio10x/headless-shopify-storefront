import React, { useState } from 'react';
import {
  Terminal,
  X,
  Play,
  Copy,
  Check,
  Zap,
  Code2,
  Settings,
} from 'lucide-react';
import { useStoreConfig } from '../context/StoreConfigContext';

export const GraphQLInspector: React.FC = () => {
  const { isInspectorOpen, setIsInspectorOpen, shopifyConfig, setShopifyConfig } =
    useStoreConfig();

  const [activeTab, setActiveTab] = useState<'console' | 'credentials'>('console');
  const [copiedQuery, setCopiedQuery] = useState(false);

  // Pre-configured Shopify queries
  const exampleQueries = [
    {
      name: 'Get Products Query (GraphQL 2024-07)',
      query: `query GetProducts($first: Int = 10) {
  products(first: $first) {
    edges {
      node {
        id
        title
        handle
        vendor
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
        variants(first: 5) {
          edges {
            node {
              id
              title
              price {
                amount
              }
              quantityAvailable
            }
          }
        }
      }
    }
  }
}`,
    },
    {
      name: 'Cart Create Mutation',
      query: `mutation cartCreate($input: CartInput!) {
  cartCreate(input: $input) {
    cart {
      id
      checkoutUrl
      lines(first: 10) {
        edges {
          node {
            id
            quantity
          }
        }
      }
      cost {
        totalAmount {
          amount
          currencyCode
        }
      }
    }
  }
}`,
    },
  ];

  const [selectedExample, setSelectedExample] = useState(0);
  const [editorQuery, setEditorQuery] = useState(exampleQueries[0].query);
  const [queryResponse, setQueryResponse] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  if (!isInspectorOpen) return null;

  const handleRunQuery = async () => {
    setIsExecuting(true);
    setQueryResponse(null);

    try {
      const res = await fetch('/api/shopify/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: editorQuery, variables: {} }),
      });
      const data = await res.json();
      setQueryResponse(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setQueryResponse(JSON.stringify({ error: err.message }, null, 2));
    } finally {
      setIsExecuting(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(editorQuery);
    setCopiedQuery(true);
    setTimeout(() => setCopiedQuery(false), 2000);
  };

  return (
    <div
      id="graphql-inspector-backdrop"
      onClick={() => setIsInspectorOpen(false)}
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
    >
      <div
        id="graphql-inspector-card"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-white text-neutral-900 rounded-3xl border border-neutral-200 shadow-2xl overflow-hidden flex flex-col h-[85vh] font-mono"
      >
        {/* Top Control Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-neutral-50/60">
          <div className="flex items-center space-x-2.5">
            <Terminal className="w-4 h-4 text-neutral-800" />
            <span className="text-xs font-bold text-neutral-900 tracking-wider uppercase">
              Shopify Storefront GraphQL Console (2024-07)
            </span>
          </div>

          <button
            onClick={() => setIsInspectorOpen(false)}
            className="p-1.5 text-neutral-400 hover:text-neutral-900 bg-neutral-100 rounded-full"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center space-x-6 px-6 border-b border-neutral-200 bg-neutral-50/30 text-xs">
          <button
            onClick={() => setActiveTab('console')}
            className={`py-3 transition-colors uppercase tracking-wider ${
              activeTab === 'console'
                ? 'border-b-2 border-neutral-900 text-neutral-900 font-semibold'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            Query Explorer
          </button>
          <button
            onClick={() => setActiveTab('credentials')}
            className={`py-3 transition-colors uppercase tracking-wider ${
              activeTab === 'credentials'
                ? 'border-b-2 border-neutral-900 text-neutral-900 font-semibold'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            Storefront Credentials
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {activeTab === 'console' ? (
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-200 overflow-hidden">
              {/* Query Editor */}
              <div className="flex flex-col h-full overflow-hidden bg-white p-5">
                <div className="flex items-center justify-between pb-3">
                  <select
                    value={selectedExample}
                    onChange={(e) => {
                      const idx = Number(e.target.value);
                      setSelectedExample(idx);
                      setEditorQuery(exampleQueries[idx].query);
                    }}
                    className="bg-neutral-50 text-neutral-800 text-xs px-3 py-1.5 rounded-lg border border-neutral-200"
                  >
                    {exampleQueries.map((ex, i) => (
                      <option key={i} value={i}>
                        {ex.name}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleCopy}
                      className="p-1.5 text-neutral-400 hover:text-neutral-800"
                      title="Copy GraphQL Query"
                    >
                      {copiedQuery ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={handleRunQuery}
                      disabled={isExecuting}
                      className="px-3.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium rounded-lg flex items-center space-x-1.5 shadow-xs"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{isExecuting ? 'Running...' : 'Execute'}</span>
                    </button>
                  </div>
                </div>

                <textarea
                  value={editorQuery}
                  onChange={(e) => setEditorQuery(e.target.value)}
                  className="flex-1 w-full bg-neutral-50 p-4 rounded-xl text-neutral-800 text-xs font-mono focus:outline-none resize-none border border-neutral-200 leading-relaxed"
                  spellCheck={false}
                />
              </div>

              {/* JSON Response Area */}
              <div className="flex flex-col h-full overflow-hidden bg-white p-5">
                <div className="pb-3 text-xs text-neutral-500 uppercase tracking-wider">
                  Storefront API Response (JSON)
                </div>
                <div className="flex-1 bg-neutral-50 p-4 rounded-xl border border-neutral-200 overflow-y-auto text-xs text-neutral-800">
                  {queryResponse ? (
                    <pre className="whitespace-pre-wrap leading-relaxed">{queryResponse}</pre>
                  ) : (
                    <div className="text-neutral-400 text-center py-24">
                      Click 'Execute' to test live query against Shopify Storefront proxy
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 max-w-lg space-y-4 text-xs">
              <h4 className="font-semibold text-neutral-900 uppercase tracking-wider">
                Production Shopify Credentials
              </h4>
              <p className="text-neutral-500 leading-relaxed font-light">
                Configure your custom Shopify store domain and Storefront API Access Token to query your live production catalog directly.
              </p>
              <div className="space-y-4 pt-2">
                <div>
                  <label className="text-neutral-700 block mb-1.5 uppercase tracking-wider font-medium">
                    Store Domain (.myshopify.com)
                  </label>
                  <input
                    type="text"
                    value={shopifyConfig.shopDomain}
                    onChange={(e) => setShopifyConfig({ ...shopifyConfig, shopDomain: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900"
                  />
                </div>
                <div>
                  <label className="text-neutral-700 block mb-1.5 uppercase tracking-wider font-medium">
                    Storefront Access Token
                  </label>
                  <input
                    type="password"
                    value={shopifyConfig.storefrontAccessToken}
                    onChange={(e) => setShopifyConfig({ ...shopifyConfig, storefrontAccessToken: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-900"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
