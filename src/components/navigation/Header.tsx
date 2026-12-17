'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ShoppingBag, User, Heart, Menu, X, Search } from 'lucide-react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { CountrySelector } from '@/components/navigation/CountrySelector';
import { AboutMegaMenu } from '@/components/navigation/AboutMegaMenu';
import { ShopMegaMenu } from '@/components/navigation/ShopMegaMenu';
import { GuidesMegaMenu } from '@/components/navigation/GuidesMegaMenu';

import { getLocalCart } from '@/lib/shopify/local-cart';

// Interaction-only UI: loaded the first time the shopper opens it.
const CartDrawer = dynamic(() => import('@/components/cart/CartDrawer').then((m) => m.CartDrawer));
const SearchModal = dynamic(() => import('@/components/navigation/SearchModal').then((m) => m.SearchModal));
const MobileMenu = dynamic(() => import('@/components/navigation/MobileMenu').then((m) => m.MobileMenu));
import { useWishlist } from '@/components/providers/WishlistProvider';

interface HeaderProps {
  /** When true the header starts transparent and overlays the hero image. */
  transparent?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ transparent = false }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  // Empty on the server and during hydration, so the badge only appears after mount.
  const { ids: wishlistIds } = useWishlist();
  const wishlistCount = wishlistIds.length;

  useEffect(() => {
    const threshold = transparent ? 80 : 20;
    const handleScroll = () => {
      setIsScrolled(window.scrollY > threshold);
    };
    // Run once immediately in case the page is loaded mid-scroll.
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [transparent]);

  // "/" and Ctrl/Cmd+K open search. "/" is ignored while the shopper is
  // typing in a field so it is never hijacked from a form.
  useEffect(() => {
    const handleSearchShortcut = (event: KeyboardEvent) => {
      const target = event.target;
      const isTypingInField =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if (event.key === '/' && !isTypingInField) {
        event.preventDefault();
        searchButtonRef.current?.focus();
        setSearchOpen(true);
      } else if ((event.ctrlKey || event.metaKey) && (event.key === 'k' || event.key === 'K')) {
        event.preventDefault();
        searchButtonRef.current?.focus();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleSearchShortcut);
    return () => window.removeEventListener('keydown', handleSearchShortcut);
  }, []);

  useEffect(() => {
    const cart = getLocalCart();
    setCartCount(cart.totalQuantity);

    const handleCartUpdate = (e: CustomEvent) => {
      setCartCount(e.detail.totalQuantity || 0);
      if (e.detail.totalQuantity > 0) {
        setCartOpen(true);
      }
    };

    window.addEventListener('sukla:cart-updated', handleCartUpdate as EventListener);
    return () => window.removeEventListener('sukla:cart-updated', handleCartUpdate as EventListener);
  }, []);

  // true when we should show the transparent/overlay style
  const isOverlay = transparent && !isScrolled;

  return (
    <>
      {/* Top Announcement Bar — fixed above the navbar; hidden in overlay/hero mode */}
      <div
        className={`hidden md:flex fixed top-0 left-0 right-0 z-50 bg-[var(--sukla-charcoal)] text-[var(--sukla-ivory)] py-2 px-4 text-center text-[11px] font-sans uppercase tracking-[0.1em] border-b border-white/10 transition-all duration-300 ${
          isOverlay ? 'opacity-0 pointer-events-none -translate-y-full' : 'opacity-100 translate-y-0'
        }`}
      >
        <div className="editorial-container flex justify-between items-center w-full">
          <span className="hidden md:inline text-[var(--sukla-taupe-text)]"><span className="nums">10%</span> cashback on first purchase</span>
          <span>Complimentary Global White-Glove Delivery on orders over <span className="nums">$2,500</span></span>
          <span className="hidden md:inline text-[var(--sukla-taupe-text)]">AUTHENTIC HANDCRAFTED LUXURY</span>
        </div>
      </div>

      {/* Main Navbar — sits below the announcement bar on desktop once scrolled */}
      <header
        className={`fixed left-0 right-0 z-50 w-full transition-all duration-500 ${
          isOverlay
            ? 'top-0 bg-transparent border-b border-transparent py-4 shadow-none'
            : isScrolled
            ? 'top-0 bg-[var(--sukla-ivory)]/95 backdrop-blur-md border-b border-[var(--sukla-muted-border)] py-2 shadow-subtle'
            : 'top-8 bg-[var(--sukla-ivory)] border-b border-[var(--sukla-muted-border)]/60 py-2'
        }`}
      >
        <div className="w-full px-4 md:px-5 flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3 lg:gap-6 xl:gap-10">
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`lg:hidden p-1 transition-colors hover:text-[var(--sukla-terracotta)] ${isOverlay ? 'text-white' : 'text-[var(--sukla-charcoal)]'}`}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Brand Logo - Left */}
          <Link href="/" className="flex shrink-0 items-center gap-2 md:gap-3">
            <Image
              src="/images/visual-mark/visualmark.png"
              alt=""
              width={2000}
              height={2000}
              unoptimized
              sizes="48px"
              priority
              className={`h-11 w-11 md:h-12 md:w-12 object-contain transition-all duration-300 ${isOverlay ? '[filter:drop-shadow(0_1px_3px_rgba(0,0,0,0.5))]' : ''}`}
            />
            <span className="flex flex-col leading-none">
              <span className={`whitespace-nowrap font-[family-name:var(--font-montserrat)] text-sm min-[400px]:text-base md:text-xl tracking-[0.16em] md:tracking-[0.22em] font-medium uppercase transition-colors duration-300 ${isOverlay ? 'text-white' : 'text-[var(--sukla-charcoal)]'}`}>
                SUKLA RUGS
              </span>
              <span className={`mt-1 hidden sm:block text-[9px] uppercase tracking-[0.3em] font-sans transition-colors duration-300 ${isOverlay ? 'text-white/70' : 'text-[var(--sukla-taupe-text)]'}`}>
                Bhadohi • India
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            data-inverted={isOverlay}
            className={`hidden lg:flex items-center whitespace-nowrap space-x-4 xl:space-x-8 text-[13px] xl:text-sm font-sans tracking-[0.01em] transition-colors duration-300 ${isOverlay ? 'text-white' : 'text-[var(--sukla-charcoal)]'}`}
          >
            
            {/* SHOP mega menu */}
            <ShopMegaMenu />

            {/* ABOUT US mega menu */}
            <AboutMegaMenu />

            {/* GUIDES mega menu (same behaviour as Shop) */}
            <GuidesMegaMenu />

            {/* SERVICES */}
            <Link href="/customisation" className={`hover-underline-animation font-medium transition-colors duration-300 ${isOverlay ? 'text-white/90 hover:text-white' : 'text-[var(--sukla-terracotta)]'}`}>
              Customisation
            </Link>

            <Link href="/contact" className="hover-underline-animation font-medium">
              Contact Us
            </Link>
          </nav>
          </div>

          <div className={`flex shrink-0 items-center space-x-1.5 sm:space-x-5 transition-colors duration-300 ${isOverlay ? 'text-white' : 'text-[var(--sukla-charcoal)]'}`}>
            {/* Country and currency. In the mobile menu on small screens. */}
            <div className="hidden sm:block">
              <CountrySelector inverted={isOverlay} />
            </div>

            <button
              ref={searchButtonRef}
              type="button"
              onClick={() => setSearchOpen(true)}
              className={`p-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sukla-charcoal)] ${isOverlay ? 'hover:text-white/70' : 'hover:text-[var(--sukla-terracotta)]'}`}
              aria-label="Search"
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
              aria-controls="site-search-modal"
            >
              <Search className="w-5 h-5 stroke-[1.5]" />
            </button>

            <Link
              href="/wishlist"
              className={`p-1.5 transition-colors relative ${isOverlay ? 'hover:text-white/70' : 'hover:text-[var(--sukla-terracotta)]'}`}
              aria-label={wishlistCount > 0 ? `Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}` : 'Wishlist'}
            >
              <Heart className="w-5 h-5 stroke-[1.5]" />
              {wishlistCount > 0 && (
                <span
                  aria-hidden="true"
                  className="nums absolute -top-1 -right-1 bg-[var(--sukla-terracotta)] text-white text-[9px] font-bold min-w-4 h-4 px-[3px] rounded-full flex items-center justify-center"
                >
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/account"
              className={`p-1.5 transition-colors hidden sm:block ${isOverlay ? 'hover:text-white/70' : 'hover:text-[var(--sukla-terracotta)]'}`}
              aria-label="Customer Account"
            >
              <User className="w-5 h-5 stroke-[1.5]" />
            </Link>

            <button
              onClick={() => setCartOpen(true)}
              className={`p-1.5 transition-colors relative ${isOverlay ? 'hover:text-white/70' : 'hover:text-[var(--sukla-terracotta)]'}`}
              aria-label={cartCount > 0 ? `Open shopping cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}` : 'Open shopping cart'}
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
              {cartCount > 0 && (
                <span className="nums absolute -top-1 -right-1 bg-[var(--sukla-terracotta)] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <MobileMenu onClose={() => setMobileMenuOpen(false)} onOpenCart={() => setCartOpen(true)} cartCount={cartCount} />
      )}

      {/* Global Drawers & Modals */}
      {searchOpen && <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}
      {cartOpen && <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />}
    </>
  );
};
