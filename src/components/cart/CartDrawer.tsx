'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { shopifyCdnLoader } from '@/lib/shopify-image-loader';
import Link from 'next/link';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { Cart } from '@/types';
import { getLocalCart, updateLocalCartLine, removeFromLocalCartLine } from '@/lib/shopify/local-cart';
import { Button } from '@/components/ui/Button';
import { trackEvent } from '@/lib/analytics';
import { fbqEvent } from '@/lib/meta-pixel';
import { formatMoney } from '@/lib/format-money';
import { getDisplayTitle, isPlaceholderVariantTitle } from '@/lib/product-display';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { CART_DUTIES_NOTE, CART_DUTIES_ROW } from '@/lib/legal/policy-highlights';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

// Threshold in the store currency (INR). Approximately equivalent to the former $2,500 USD.
const FREE_SHIPPING_THRESHOLD_INR = 200000;
const FREE_SHIPPING_THRESHOLD_USD = 2500;

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const { format } = useCurrency();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  useEffect(() => {
    setCart(getLocalCart());

    const handleCartUpdate = (e: CustomEvent<Cart>) => {
      setCart(e.detail);
    };

    window.addEventListener('sukla:cart-updated', handleCartUpdate as EventListener);
    return () => {
      window.removeEventListener('sukla:cart-updated', handleCartUpdate as EventListener);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = cart ? parseFloat(cart.cost.subtotalAmount.amount) : 0;
  const currencyCode = cart?.cost.subtotalAmount.currencyCode ?? 'INR';
  const subtotalDisplay = format(subtotal, currencyCode);
  // Show the free-shipping progress bar for both INR (store currency) and USD visitors.
  const FREE_SHIPPING_THRESHOLD = currencyCode === 'INR' ? FREE_SHIPPING_THRESHOLD_INR : FREE_SHIPPING_THRESHOLD_USD;
  const showShippingThreshold = currencyCode === 'INR' || currencyCode === 'USD';
  const progressToFreeShipping = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleUpdateQty = (lineId: string, currentQty: number, delta: number) => {
    const newQty = currentQty + delta;
    const updated = updateLocalCartLine(lineId, newQty);
    setCart(updated);
  };

  const handleRemoveLine = (lineId: string) => {
    const updated = removeFromLocalCartLine(lineId);
    setCart(updated);
    trackEvent('remove_from_cart', { lineId });
  };

  const handleCheckout = async () => {
    if (!cart?.lines.length || isCheckingOut) return;

    trackEvent('begin_checkout', { subtotal, quantity: cart?.totalQuantity });
    fbqEvent('track', 'InitiateCheckout', {
      currency: cart?.cost?.subtotalAmount?.currencyCode ?? 'INR',
      value: subtotal,
      num_items: cart?.totalQuantity
    });

    setIsCheckingOut(true);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lines: cart.lines.map((line) => ({
            merchandiseId: line.merchandise.id,
            quantity: line.quantity
          }))
        })
      });
      const result = (await response.json()) as { checkoutUrl?: string; error?: string };

      if (!response.ok || !result.checkoutUrl) {
        throw new Error(result.error || 'Unable to start checkout.');
      }

      window.location.assign(result.checkoutUrl);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to start checkout. Please try again.');
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Shopping Cart">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-500"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white text-[var(--sukla-charcoal)] shadow-2xl flex flex-col justify-between">
          
          {/* Drawer Header */}
          <div className="p-6 border-b border-[var(--sukla-muted-border)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-5 h-5 text-[var(--sukla-taupe-text)]" />
              <h2 className="heading text-lg">Your Selection</h2>
              <span className="nums text-xs bg-[var(--sukla-sand)] px-2 py-0.5 rounded-full font-medium">
                {cart?.totalQuantity || 0}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-[var(--sukla-charcoal)] hover:text-[var(--sukla-terracotta)] transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Incentive (USD only, see showShippingThreshold) */}
          {showShippingThreshold && (
            <div className="bg-white px-6 py-3 border-b border-[var(--sukla-muted-border)]">
              <div className="flex items-center justify-between text-xs font-sans mb-1.5">
                <span className="flex items-center gap-1.5 text-[var(--sukla-charcoal)] font-medium">
                  <Truck className="w-4 h-4 text-[var(--sukla-terracotta)]" />
                  {remainingForFreeShipping > 0 ? (
                    <span>
                      Add <span className="nums">{format(remainingForFreeShipping, currencyCode).text}</span> for
                      complimentary global shipping
                    </span>
                  ) : (
                    'Complimentary White-Glove Global Shipping Unlocked'
                  )}
                </span>
              </div>
              <div className="w-full h-1 bg-[var(--sukla-sand)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--sukla-terracotta)] transition-all duration-500"
                  style={{ width: `${progressToFreeShipping}%` }}
                />
              </div>
            </div>
          )}

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {!cart || cart.lines.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <ShoppingBag className="w-12 h-12 stroke-1 text-[var(--sukla-taupe-text)] mx-auto" />
                <p className="font-sans text-base text-[var(--sukla-charcoal)]/80">
                  Your cart is currently empty.
                </p>
                <p className="text-xs text-[var(--sukla-taupe-text)] font-sans max-w-xs mx-auto">
                  Explore our handcrafted collections from Bhadohi, UP.
                </p>
                <Button variant="outline" size="sm" onClick={onClose} href="/shop">
                  Discover Rugs
                </Button>
              </div>
            ) : (
              cart.lines.map((line) => (
                <div key={line.id} className="flex gap-4 pb-6 border-b border-[var(--sukla-muted-border)]">
                  {/* Thumbnail */}
                  <div className="relative w-20 h-24 bg-white shrink-0 overflow-hidden border border-[var(--sukla-muted-border)]">
                    {line.merchandise.product.featuredImage ? (
                      <Image
                        src={line.merchandise.product.featuredImage.url}
                        alt={getDisplayTitle(line.merchandise.product.title).display}
                        fill
                        loader={shopifyCdnLoader}
                        className="object-cover"
                        sizes="80px"
                      />
                    ) : (
                      <div className="w-full h-full bg-[var(--sukla-sand)]" />
                    )}
                  </div>

                  {/* Info & Quantity Controls */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          {line.merchandise.product.collection?.title && (
                            <span className="block text-[10px] uppercase tracking-widest text-[var(--sukla-taupe-text)]">
                              {line.merchandise.product.collection.title}
                            </span>
                          )}
                          <Link
                            href={`/products/${line.merchandise.product.handle}`}
                            onClick={onClose}
                            title={line.merchandise.product.title}
                            className="heading text-sm hover:text-[var(--sukla-terracotta)] transition-colors line-clamp-2"
                          >
                            {getDisplayTitle(line.merchandise.product.title).display}
                          </Link>
                        </div>
                        <button
                          onClick={() => handleRemoveLine(line.id)}
                          className="shrink-0 -m-2 p-3 text-[var(--sukla-taupe-text)] hover:text-red-700 transition-colors"
                          title="Remove item"
                          aria-label={`Remove ${getDisplayTitle(line.merchandise.product.title).display} from cart`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {!isPlaceholderVariantTitle(line.merchandise.title) && (
                        <span className="text-xs text-[var(--sukla-charcoal)]/70 font-sans mt-0.5 block">
                          {line.merchandise.title}
                        </span>
                      )}
                    </div>

                    <div className="flex justify-between items-center mt-3">
                      {/* Qty Selector */}
                      <div className="flex items-center border border-[var(--sukla-muted-border)] bg-white">
                        <button
                          onClick={() => handleUpdateQty(line.id, line.quantity, -1)}
                          className="px-3 py-2.5 text-[var(--sukla-charcoal)] hover:bg-[var(--sukla-sand)] transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="nums px-3 text-xs font-medium" aria-live="polite">{line.quantity}</span>
                        <button
                          onClick={() => handleUpdateQty(line.id, line.quantity, 1)}
                          className="px-3 py-2.5 text-[var(--sukla-charcoal)] hover:bg-[var(--sukla-sand)] transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="nums text-sm font-medium">
                        {
                          format(
                            parseFloat(line.merchandise.price.amount) * line.quantity,
                            line.merchandise.price.currencyCode
                          ).text
                        }
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer */}
          {cart && cart.lines.length > 0 && (
            <div className="p-6 border-t border-[var(--sukla-muted-border)] bg-white/80 space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-sans text-[var(--sukla-taupe-text)]">
                  <span>Subtotal</span>
                  <span className="nums text-[var(--sukla-charcoal)] font-medium">
                    {subtotalDisplay.text}
                  </span>
                </div>
                <div className="flex justify-between text-xs font-sans text-[var(--sukla-taupe-text)]">
                  <span>{CART_DUTIES_ROW.label}</span>
                  <Link
                    href={CART_DUTIES_ROW.href}
                    onClick={onClose}
                    className="underline underline-offset-2 hover:text-[var(--sukla-charcoal)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-terracotta)]"
                  >
                    {CART_DUTIES_ROW.value}
                  </Link>
                </div>
                <div className="flex justify-between items-baseline text-sm font-sans text-[var(--sukla-charcoal)] font-semibold pt-2 border-t border-[var(--sukla-muted-border)]">
                  <span className="eyebrow text-[11px]">Total</span>
                  <span className="nums text-base">{subtotalDisplay.text}</span>
                </div>
                {subtotalDisplay.approximate && (
                  <p className="text-[11px] font-sans text-[var(--sukla-taupe-text)] text-right">
                    Approximate. You are charged <span className="nums">{formatMoney(subtotal, currencyCode)}</span>{' '}
                    {currencyCode} at checkout.
                  </p>
                )}
              </div>

              <Button variant="primary" fullWidth onClick={handleCheckout} disabled={isCheckingOut} className="group">
                <span>{isCheckingOut ? 'Connecting to secure checkout...' : 'Proceed to Checkout'}</span>
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>

              <p className="text-center text-[11px] font-sans text-[var(--sukla-taupe-text)]">
                {CART_DUTIES_NOTE.text}{' '}
                <Link
                  href={CART_DUTIES_NOTE.href}
                  onClick={onClose}
                  className="underline underline-offset-2 hover:text-[var(--sukla-charcoal)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-terracotta)]"
                >
                  {CART_DUTIES_NOTE.linkLabel}
                </Link>
              </p>

              <div className="flex items-center justify-center gap-2 text-[10px] text-[var(--sukla-taupe-text)] font-sans">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Shopify Encrypted & Guaranteed Authenticity</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
