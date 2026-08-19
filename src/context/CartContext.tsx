import React, { createContext, useContext, useState, useEffect } from 'react';
import { Cart, CartLine, Product, ProductVariant } from '../types/shopify';
import { useStoreConfig } from './StoreConfigContext';
import { executeShopifyGraphQL } from '../services/shopifyGraphql';

interface AddItemOptions {
  openDrawer?: boolean;
  notify?: boolean;
}

interface CartContextType {
  cart: Cart;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  addItem: (variant: ProductVariant, product: Product, quantity?: number, options?: AddItemOptions) => Promise<void>;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
  applyDiscount: (code: string) => { success: boolean; message: string };
  removeDiscount: (code: string) => void;
  setNote: (note: string) => void;
  freeShippingThresholdUSD: number;
  freeShippingProgress: {
    eligible: boolean;
    percentage: number;
    remainingUSD: number;
  };
  isCheckingOut: boolean;
  createCheckoutSession: () => Promise<string | null>;
  totalSavingsUSD: number;
}

const FREE_SHIPPING_THRESHOLD_USD = 150;

const initialCart: Cart = {
  id: 'cart-init',
  checkoutUrl: '',
  totalQuantity: 0,
  lines: [],
  cost: {
    subtotalAmount: { amount: '0.00', currencyCode: 'USD' },
    totalAmount: { amount: '0.00', currencyCode: 'USD' },
    totalTaxAmount: { amount: '0.00', currencyCode: 'USD' },
  },
  discountCodes: [],
  note: '',
  updatedAt: new Date().toISOString(),
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart>(initialCart);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const { showToast } = useStoreConfig();

  // Load cart from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('storefront_cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (parsed && Array.isArray(parsed.lines)) {
          setCart(recalculateCart(parsed));
        }
      }
    } catch (e) {
      console.error('Failed reading cart from localStorage:', e);
    }
  }, []);

  // Save cart to localStorage on changes
  const saveAndSetCart = (newCart: Cart) => {
    const updated = recalculateCart(newCart);
    setCart(updated);
    try {
      localStorage.setItem('storefront_cart', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed saving cart to localStorage:', e);
    }
    return updated;
  };

  function recalculateCart(baseCart: Cart): Cart {
    let subtotalUSD = 0;
    let totalQty = 0;

    const updatedLines = baseCart.lines.map((line) => {
      const unitPrice = parseFloat(line.merchandise.price.amount) || 0;
      const lineTotal = unitPrice * line.quantity;
      subtotalUSD += lineTotal;
      totalQty += line.quantity;

      return {
        ...line,
        cost: {
          subtotalAmount: {
            amount: lineTotal.toFixed(2),
            currencyCode: 'USD' as const,
          },
          totalAmount: {
            amount: lineTotal.toFixed(2),
            currencyCode: 'USD' as const,
          },
        },
      };
    });

    // Calculate discount
    let discountMultiplier = 1.0;
    let activeDiscount = baseCart.discountCodes.find((d) => d.applicable);
    if (activeDiscount) {
      if (activeDiscount.code.toUpperCase() === 'WELCOME10') discountMultiplier = 0.90;
      else if (activeDiscount.code.toUpperCase() === 'VIP20') discountMultiplier = 0.80;
      else if (activeDiscount.code.toUpperCase() === 'SHOPIFY2025') discountMultiplier = 0.85;
      else if (activeDiscount.code.toUpperCase() === 'FREESHIP') discountMultiplier = 1.0;
    }

    const discountedSubtotal = subtotalUSD * discountMultiplier;
    const taxUSD = discountedSubtotal * 0.08; // 8% estimated tax
    const totalUSD = discountedSubtotal + taxUSD;

    return {
      ...baseCart,
      totalQuantity: totalQty,
      lines: updatedLines,
      cost: {
        subtotalAmount: {
          amount: subtotalUSD.toFixed(2),
          currencyCode: 'USD',
        },
        totalAmount: {
          amount: totalUSD.toFixed(2),
          currencyCode: 'USD',
        },
        totalTaxAmount: {
          amount: taxUSD.toFixed(2),
          currencyCode: 'USD',
        },
      },
      updatedAt: new Date().toISOString(),
    };
  }

  const addItem = async (
    variant: ProductVariant,
    product: Product,
    quantity: number = 1,
    options: AddItemOptions = { openDrawer: true, notify: true }
  ) => {
    // Record optimistic GraphQL telemetry in background
    executeShopifyGraphQL(
      `mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
        cartLinesAdd(cartId: $cartId, lines: $lines) {
          cart { id totalQuantity }
        }
      }`,
      {
        cartId: cart.id,
        lines: [{ merchandiseId: variant.id, quantity }],
      },
      'CartLinesAdd'
    );

    const existingIndex = cart.lines.findIndex((l) => l.merchandise.id === variant.id);
    let newLines = [...cart.lines];

    if (existingIndex > -1) {
      const existingLine = newLines[existingIndex];
      const maxStock = variant.quantityAvailable || 99;
      const nextQty = Math.min(existingLine.quantity + quantity, maxStock);
      newLines[existingIndex] = {
        ...existingLine,
        quantity: nextQty,
      };
    } else {
      const newLine: CartLine = {
        id: `line-${variant.id}-${Date.now()}`,
        quantity,
        merchandise: {
          ...variant,
          product: {
            id: product.id,
            title: product.title,
            handle: product.handle,
            vendor: product.vendor,
            featuredImage: variant.image || product.featuredImage,
          },
        },
        cost: {
          subtotalAmount: {
            amount: (parseFloat(variant.price.amount) * quantity).toFixed(2),
            currencyCode: 'USD',
          },
          totalAmount: {
            amount: (parseFloat(variant.price.amount) * quantity).toFixed(2),
            currencyCode: 'USD',
          },
        },
      };
      newLines.push(newLine);
    }

    saveAndSetCart({
      ...cart,
      lines: newLines,
    });

    if (options.notify) {
      showToast({
        type: 'success',
        title: 'Added to Bag',
        message: `${quantity}× ${product.title} (${variant.title})`,
      });
    }

    if (options.openDrawer) {
      setIsCartDrawerOpen(true);
    }
  };

  const updateQuantity = (lineId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(lineId);
      return;
    }

    const newLines = cart.lines.map((line) => {
      if (line.id === lineId) {
        const maxStock = line.merchandise.quantityAvailable || 99;
        const clamped = Math.min(Math.max(1, quantity), maxStock);
        return { ...line, quantity: clamped };
      }
      return line;
    });

    saveAndSetCart({
      ...cart,
      lines: newLines,
    });
  };

  const removeItem = (lineId: string) => {
    const removedLine = cart.lines.find((l) => l.id === lineId);
    const newLines = cart.lines.filter((l) => l.id !== lineId);
    saveAndSetCart({
      ...cart,
      lines: newLines,
    });

    if (removedLine) {
      showToast({
        type: 'info',
        title: 'Item Removed',
        message: `${removedLine.merchandise.product.title} removed from cart.`,
        action: {
          label: 'Undo',
          onClick: () => {
            saveAndSetCart({
              ...cart,
              lines: [...newLines, removedLine],
            });
          },
        },
      });
    }
  };

  const clearCart = () => {
    saveAndSetCart({
      ...initialCart,
      id: `cart-${Date.now()}`,
    });
  };

  const applyDiscount = (code: string): { success: boolean; message: string } => {
    const cleanCode = code.trim().toUpperCase();
    const validCodes: Record<string, number> = {
      WELCOME10: 10,
      VIP20: 20,
      SHOPIFY2025: 15,
      FREESHIP: 0,
    };

    if (validCodes[cleanCode] !== undefined) {
      const updatedCodes = [{ code: cleanCode, applicable: true, percentage: validCodes[cleanCode] }];
      saveAndSetCart({
        ...cart,
        discountCodes: updatedCodes,
      });
      const discountMsg =
        cleanCode === 'FREESHIP'
          ? 'Free Express Shipping code applied!'
          : `${validCodes[cleanCode]}% discount code applied!`;
      showToast({
        type: 'success',
        title: 'Promotion Applied',
        message: discountMsg,
      });
      return { success: true, message: discountMsg };
    } else {
      return { success: false, message: 'Invalid promo code. Try WELCOME10, VIP20, or SHOPIFY2025' };
    }
  };

  const removeDiscount = (code: string) => {
    saveAndSetCart({
      ...cart,
      discountCodes: cart.discountCodes.filter((d) => d.code !== code),
    });
  };

  const setNote = (note: string) => {
    saveAndSetCart({
      ...cart,
      note,
    });
  };

  // Free shipping calculations
  const subtotalUSD = parseFloat(cart.cost.subtotalAmount.amount) || 0;
  const isFreeShipCodeApplied = cart.discountCodes.some((d) => d.code === 'FREESHIP');
  const eligibleForFreeShipping = isFreeShipCodeApplied || subtotalUSD >= FREE_SHIPPING_THRESHOLD_USD;
  const remainingUSD = Math.max(0, FREE_SHIPPING_THRESHOLD_USD - subtotalUSD);
  const percentage = eligibleForFreeShipping ? 100 : Math.min(100, Math.round((subtotalUSD / FREE_SHIPPING_THRESHOLD_USD) * 100));

  // Total savings
  let originalSubtotal = 0;
  cart.lines.forEach((l) => {
    const comparePrice = l.merchandise.compareAtPrice
      ? parseFloat(l.merchandise.compareAtPrice.amount)
      : parseFloat(l.merchandise.price.amount);
    originalSubtotal += comparePrice * l.quantity;
  });
  const currentTotal = parseFloat(cart.cost.totalAmount.amount) || 0;
  const totalSavingsUSD = Math.max(0, originalSubtotal * 1.08 - currentTotal);

  const createCheckoutSession = async (): Promise<string | null> => {
    setIsCheckingOut(true);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lines: cart.lines.map((l) => ({
            variantId: l.merchandise.id,
            quantity: l.quantity,
          })),
          discountCodes: cart.discountCodes.map((d) => d.code),
          note: cart.note,
        }),
      });

      const data = await response.json();
      if (data.checkoutUrl) {
        return data.checkoutUrl;
      }
      return `https://checkout.shopify.com/c/mock-${Date.now()}`;
    } catch (e) {
      console.error('Checkout creation error:', e);
      return `https://checkout.shopify.com/c/mock-${Date.now()}`;
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        applyDiscount,
        removeDiscount,
        setNote,
        freeShippingThresholdUSD: FREE_SHIPPING_THRESHOLD_USD,
        freeShippingProgress: {
          eligible: eligibleForFreeShipping,
          percentage,
          remainingUSD,
        },
        isCheckingOut,
        createCheckoutSession,
        totalSavingsUSD,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
