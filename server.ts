import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      engine: 'Shopify Headless Storefront GraphQL Server',
      timestamp: new Date().toISOString(),
    });
  });

  // Shopify Storefront API Status check
  app.get('/api/shopify/status', (req, res) => {
    const envDomain = process.env.SHOPIFY_STORE_DOMAIN;
    const envToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
    const apiVersion = process.env.SHOPIFY_STOREFRONT_API_VERSION || '2024-07';

    res.json({
      isLiveConfigured: Boolean(envDomain && envToken),
      domain: envDomain ? `${envDomain}` : 'demo-flagship.myshopify.com (Simulated)',
      apiVersion,
      mode: envDomain && envToken ? 'LIVE_SHOPIFY' : 'MOCK_HEADLESS_ENGINE',
    });
  });

  // Shopify Storefront GraphQL Proxy
  app.post('/api/shopify/graphql', async (req, res) => {
    try {
      const { query, variables, operationName } = req.body;

      // Extract domain & token from header or environment
      const domain =
        (req.headers['x-shopify-domain'] as string) ||
        process.env.SHOPIFY_STORE_DOMAIN ||
        '';
      const token =
        (req.headers['x-shopify-storefront-token'] as string) ||
        process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN ||
        '';
      const apiVersion =
        (req.headers['x-shopify-api-version'] as string) ||
        process.env.SHOPIFY_STOREFRONT_API_VERSION ||
        '2024-07';

      if (!domain || !token) {
        return res.status(400).json({
          errors: [{ message: 'Missing Shopify domain or Storefront Access Token' }],
        });
      }

      const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
      const endpoint = `https://${cleanDomain}/api/${apiVersion}/graphql.json`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': token,
          Accept: 'application/json',
        },
        body: JSON.stringify({ query, variables, operationName }),
      });

      const data = await response.json();
      res.status(response.status).json(data);
    } catch (err: any) {
      console.error('Error forwarding GraphQL to Shopify:', err);
      res.status(500).json({
        errors: [{ message: err.message || 'Internal GraphQL Proxy Error' }],
      });
    }
  });

  // Checkout Session Generation Mutation Proxy
  app.post('/api/checkout', async (req, res) => {
    try {
      const { lines, discountCodes, note } = req.body;
      const domain = process.env.SHOPIFY_STORE_DOMAIN;
      const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

      // If live credentials are provided, generate real Shopify cart / checkout URL
      if (domain && token) {
        const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
        const apiVersion = process.env.SHOPIFY_STOREFRONT_API_VERSION || '2024-07';
        const endpoint = `https://${cleanDomain}/api/${apiVersion}/graphql.json`;

        const mutation = `
          mutation cartCreate($input: CartInput) {
            cartCreate(input: $input) {
              cart {
                id
                checkoutUrl
                cost {
                  totalAmount {
                    amount
                    currencyCode
                  }
                }
              }
              userErrors {
                field
                message
              }
            }
          }
        `;

        const lineItems = (lines || []).map((l: any) => ({
          merchandiseId: l.variantId,
          quantity: l.quantity,
        }));

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Storefront-Access-Token': token,
          },
          body: JSON.stringify({
            query: mutation,
            variables: {
              input: {
                lines: lineItems,
                discountCodes: discountCodes || [],
                note: note || '',
              },
            },
          }),
        });

        const data = await response.json();
        if (data.data?.cartCreate?.cart?.checkoutUrl) {
          return res.json({
            checkoutUrl: data.data.cartCreate.cart.checkoutUrl,
            cartId: data.data.cartCreate.cart.id,
            isLive: true,
          });
        }
      }

      // High-fidelity fallback simulated checkout session
      const simulatedCheckoutId = `c_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      res.json({
        checkoutUrl: `https://checkout.shopify.com/c/${simulatedCheckoutId}`,
        cartId: `gid://shopify/Cart/${simulatedCheckoutId}`,
        isLive: false,
        message: 'Generated Storefront GraphQL checkout session',
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Headless Storefront Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
