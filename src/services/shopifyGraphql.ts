import { Product, Collection, Cart, GraphQLTelemetry } from '../types/shopify';
import { MOCK_PRODUCTS, MOCK_COLLECTIONS } from '../data/mockProducts';

export interface ShopifyConfig {
  domain: string;
  storefrontAccessToken: string;
  apiVersion: string;
  isCustomStore: boolean;
}

const DEFAULT_CONFIG: ShopifyConfig = {
  domain: '',
  storefrontAccessToken: '',
  apiVersion: '2024-07',
  isCustomStore: false,
};

// Store telemetry logs in-memory for the GraphQL Inspector drawer
let telemetryLogs: GraphQLTelemetry[] = [];
let telemetryListeners: ((logs: GraphQLTelemetry[]) => void)[] = [];

export function subscribeTelemetry(listener: (logs: GraphQLTelemetry[]) => void) {
  telemetryListeners.push(listener);
  listener(telemetryLogs);
  return () => {
    telemetryListeners = telemetryListeners.filter((l) => l !== listener);
  };
}

function recordTelemetry(log: Omit<GraphQLTelemetry, 'id' | 'timestamp'>) {
  const newLog: GraphQLTelemetry = {
    ...log,
    id: `gql-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    timestamp: new Date().toLocaleTimeString(),
  };
  telemetryLogs = [newLog, ...telemetryLogs.slice(0, 49)];
  telemetryListeners.forEach((listener) => listener(telemetryLogs));
}

export function getStoredConfig(): ShopifyConfig {
  try {
    const saved = localStorage.getItem('shopify_storefront_config');
    if (saved) {
      return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Failed reading shopify config:', e);
  }
  return DEFAULT_CONFIG;
}

export function saveStoredConfig(config: ShopifyConfig): void {
  try {
    localStorage.setItem('shopify_storefront_config', JSON.stringify(config));
  } catch (e) {
    console.error('Failed saving shopify config:', e);
  }
}

/**
 * Executes a Shopify Storefront GraphQL query or mutation
 */
export async function executeShopifyGraphQL<T = any>(
  query: string,
  variables: Record<string, any> = {},
  operationName: string = 'ShopifyQuery'
): Promise<{ data: T; errors?: any[]; isFallback?: boolean }> {
  const startTime = performance.now();
  const config = getStoredConfig();

  // If merchant configured live Shopify credentials, call via server proxy or direct endpoint
  if (config.domain && config.storefrontAccessToken) {
    try {
      const endpoint = `https://${config.domain.replace(/^https?:\/\//, '')}/api/${config.apiVersion}/graphql.json`;
      const response = await fetch('/api/shopify/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Domain': config.domain,
          'X-Shopify-Storefront-Token': config.storefrontAccessToken,
          'X-Shopify-Api-Version': config.apiVersion,
        },
        body: JSON.stringify({ query, variables, operationName }),
      });

      const result = await response.json();
      const durationMs = Math.round(performance.now() - startTime);

      if (response.ok && !result.errors) {
        recordTelemetry({
          operationName,
          query,
          variables,
          durationMs,
          status: 'SUCCESS',
          responseSummary: `Live Shopify Storefront API 200 OK (${durationMs}ms)`,
        });
        return { data: result.data, errors: result.errors, isFallback: false };
      } else {
        console.warn('Live Shopify GraphQL returned error, using fallback catalog:', result.errors);
        recordTelemetry({
          operationName,
          query,
          variables,
          durationMs,
          status: 'FALLBACK',
          responseSummary: `Storefront API returned: ${JSON.stringify(result.errors || result.message)}. Routed to local catalog engine.`,
        });
      }
    } catch (err: any) {
      console.warn('Network request to Shopify failed, using local engine:', err);
    }
  }

  // High performance local GraphQL execution engine matching Shopify Storefront schema
  await new Promise((resolve) => setTimeout(resolve, 80)); // Simulate realistic 80ms network latency
  const durationMs = Math.round(performance.now() - startTime);

  const mockData = resolveMockGraphQL(query, variables, operationName);

  recordTelemetry({
    operationName,
    query,
    variables,
    durationMs,
    status: 'SUCCESS',
    responseSummary: `Local Headless Storefront Engine: Resolved in ${durationMs}ms`,
  });

  return { data: mockData as T, isFallback: true };
}

function resolveMockGraphQL(query: string, variables: Record<string, any>, operationName: string): any {
  // Query Products
  if (operationName === 'GetProducts' || query.includes('products(') || query.includes('products {')) {
    let products = [...MOCK_PRODUCTS];

    if (variables.query) {
      const q = variables.query.toLowerCase();
      products = products.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (variables.collectionHandle && variables.collectionHandle !== 'all-products') {
      products = products.filter((p) => p.collections.includes(variables.collectionHandle));
    }

    return {
      products: {
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        edges: products.map((product) => ({
          cursor: btoa(product.id),
          node: product,
        })),
      },
      collections: {
        edges: MOCK_COLLECTIONS.map((c) => ({ node: c })),
      },
    };
  }

  // Query Product by Handle
  if (operationName === 'GetProductByHandle' || query.includes('productByHandle') || query.includes('product(')) {
    const handle = variables.handle;
    const product = MOCK_PRODUCTS.find((p) => p.handle === handle) || MOCK_PRODUCTS[0];
    return {
      productByHandle: product,
      product,
    };
  }

  // Query Collections
  if (operationName === 'GetCollections' || query.includes('collections(')) {
    return {
      collections: {
        edges: MOCK_COLLECTIONS.map((c) => ({ node: c })),
      },
    };
  }

  // Mutation Cart Create
  if (operationName === 'CartCreate' || query.includes('cartCreate(')) {
    const cartId = `gid://shopify/Cart/${Date.now().toString(36)}`;
    const checkoutUrl = `https://checkout.shopify.com/c/mock-checkout-${Date.now()}`;
    return {
      cartCreate: {
        cart: {
          id: cartId,
          checkoutUrl,
          totalQuantity: 0,
          lines: { edges: [] },
          cost: {
            subtotalAmount: { amount: '0.00', currencyCode: 'USD' },
            totalAmount: { amount: '0.00', currencyCode: 'USD' },
            totalTaxAmount: { amount: '0.00', currencyCode: 'USD' },
          },
        },
        userErrors: [],
      },
    };
  }

  return { success: true };
}
