'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Search,
  Menu,
  X,
  MessageCircle,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  ChevronRight,
  Phone,
} from 'lucide-react';
import { FacebookIcon, InstagramIcon } from '@/components/icons/SocialIcons';

import SearchModal from './SearchModal';
import { useCart } from '@/lib/cart/cart-context';
import { DISPLAY_WHATSAPP_NUMBER, buildWhatsAppChatUrl } from '@/lib/whatsapp';

interface NavbarProps {
  announcementText?: string;
  announcementEnabled?: boolean;
  whatsappNumber?: string;
  displayWhatsappNumber?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  logoUrl?: string;
}

export default function Navbar({
  announcementText = 'Free Nationwide Delivery across Bangladesh on orders over ৳2,500 | Order directly on WhatsApp',
  announcementEnabled = true,
  whatsappNumber = '8801777808328',
  displayWhatsappNumber = '01777-808328',
  facebookUrl = 'https://www.facebook.com/Varnoxbd/',
  instagramUrl = 'https://instagram.com/varnoxbd',
  logoUrl = '/images/varnox-logo.png',
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const pathname = usePathname();
  const { totalCount, setIsCartOpen } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop All', href: '/shop' },
    { label: 'Men', href: '/shop?gender=Men' },
    { label: 'Women', href: '/shop?gender=Women' },
    { label: 'Unisex', href: '/shop?gender=Unisex' },
    { label: 'Attar', href: '/shop?category=Attar' },
    { label: 'Best Sellers', href: '/shop?badge=bestseller' },
    { label: 'New Arrivals', href: '/shop?badge=new' },
  ];

  return (
    <>
      {/* Top Announcement Bar (Desktop & Tablet) */}
      {announcementEnabled && announcementText && (
        <div className="hidden sm:block bg-[#2E3029] text-[#FBEAD6] text-xs font-medium py-2 px-4 text-center tracking-wide border-b border-white/10">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
            <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#CBA258]" />
            <span className="truncate">{announcementText}</span>
          </div>
        </div>
      )}

      {/* Main Luxury Navigation Bar (Zahab Inspired Header) */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-[#3A3B32] shadow-md py-2 sm:py-3'
            : 'bg-[#3E3F35] py-2.5 sm:py-3.5'
        } border-b border-[#4E5045]`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Mobile Left: 3-Dot Category Discovery Trigger */}
            <div className="flex items-center lg:hidden">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 -ml-1 text-white hover:text-[#E8D19F] transition-colors focus:outline-none flex items-center justify-center rounded-lg hover:bg-white/10"
                aria-label="Explore Fragrance Categories"
                title="Categories & Fragrance Discovery"
              >
                <div className="flex flex-col items-center justify-center gap-[3.5px] w-5 h-5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E8D19F]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E8D19F]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E8D19F]" />
                </div>
              </button>
            </div>

            {/* Brand Logo & Emblem with 3D Gold Claw Insignia */}
            <div className="flex items-center justify-center flex-1 lg:flex-none">
              <Link href="/" className="group flex items-center gap-2 sm:gap-2.5">
                {/* 3D Golden Claw Logo Insignia */}
                <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-black border border-[#BA8E42]/50 shadow-md shrink-0 flex items-center justify-center">
                  <Image
                    src={logoUrl || '/images/varnox-logo.png'}
                    alt="VERNOX Gold Insignia"
                    width={40}
                    height={40}
                    priority
                    className="object-cover scale-110 group-hover:scale-125 transition-transform duration-300"
                  />
                </div>

                <div className="flex flex-col">
                  <div className="flex items-baseline gap-0.5">
                    <span className="font-serif text-xl sm:text-2xl font-medium tracking-[0.22em] text-[#E8D19F] group-hover:text-white transition-colors leading-none">
                      VERNOX
                    </span>
                    <span className="text-[9px] text-[#CBA258] font-normal tracking-normal -translate-y-1">
                      ™
                    </span>
                  </div>
                  <span className="text-[7px] sm:text-[8.5px] tracking-[0.38em] uppercase text-[#D2C5A5]/80 font-medium -mt-0.5 hidden xs:block">
                    Haute Parfumerie Dhaka
                  </span>
                </div>
              </Link>
            </div>


            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-7">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={`text-xs uppercase font-medium tracking-wider transition-colors relative py-1 ${
                      isActive
                        ? 'text-[#E8D19F]'
                        : 'text-white/85 hover:text-[#E8D19F]'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#CBA258] rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Mobile & Desktop Right Action Icons */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Circular Search Icon Button */}
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="w-9 h-9 sm:w-9 sm:h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shadow-2xs"
                aria-label="Search perfumes"
              >
                <Search className="w-4 h-4 stroke-[2.2]" />
              </button>

              {/* Circular Shopping Bag / Bag Drawer Trigger */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="w-9 h-9 sm:w-9 sm:h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors relative shadow-2xs"
                title={`Fragrance Bag (${totalCount} items)`}
                aria-label="Open fragrance bag"
              >
                <ShoppingBag className="w-4 h-4 stroke-[2]" />
                {totalCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#BA8E42] text-black text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {totalCount}
                  </span>
                )}
              </button>

              {/* Desktop WhatsApp Quick CTA */}
              <a
                href={buildWhatsAppChatUrl('Hello Vernox, I would like to consult with your fragrance expert.', whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden lg:inline-flex items-center gap-1.5 bg-[#BA8E42] hover:bg-[#a67c33] text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-xs transition-all active:scale-95 ml-2"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-white" />
                <span>WhatsApp Order</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="fixed inset-y-0 left-0 max-w-[310px] w-full bg-[#FAF7F2] shadow-2xl flex flex-col z-50 animate-in slide-in-from-left duration-300">
            {/* Header */}
            <div className="p-4 border-b border-[#4E5045] flex items-center justify-between bg-[#3E3F35] text-white">
              <div className="flex items-center gap-2.5">
                <div className="relative w-8 h-8 rounded-full overflow-hidden bg-black border border-[#BA8E42]/60 shadow-xs flex items-center justify-center">
                  <Image
                    src={logoUrl || '/images/varnox-logo.png'}
                    alt="VERNOX Logo"
                    width={32}
                    height={32}
                    className="object-cover scale-110"
                  />
                </div>
                <div>
                  <span className="font-serif text-lg tracking-[0.2em] text-[#E8D19F]">
                    VERNOX
                  </span>
                  <span className="text-[7.5px] tracking-[0.25em] uppercase text-[#D2C5A5] block -mt-0.5">
                    Dhaka Atelier
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>


            {/* Quick Search */}
            <div className="p-4 border-b border-[#EFE8E1] bg-white">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsSearchOpen(true);
                }}
                className="w-full flex items-center gap-2.5 text-xs text-[#6B6864] bg-[#FAF7F2] px-3.5 py-2.5 rounded-xl border border-[#E5BCA9]/50"
              >
                <Search className="w-4 h-4 text-[#BA8E42]" />
                <span>Search perfume oils & attars...</span>
              </button>
            </div>

            {/* Links List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7556] px-3 py-1">
                Fragrance Catalog
              </div>
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-[#1C1917] hover:bg-[#FBEAD6]/50 transition-colors"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#BA8E42] opacity-70" />
                </Link>
              ))}

              <div className="pt-4 border-t border-[#EFE8E1] mt-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7556] px-3 py-1">
                  Olfactory Discovery
                </div>
                <div className="grid grid-cols-2 gap-1.5 px-1 pt-1">
                  {['Sweet', 'Oud', 'Floral', 'Woody', 'Fresh', 'Citrus'].map((family) => (
                    <Link
                      key={family}
                      href={`/shop?family=${family}`}
                      className="text-xs px-2.5 py-2 rounded-lg bg-white border border-[#EFE8E1] text-[#1C1917] hover:border-[#BA8E42] text-center font-medium shadow-2xs"
                    >
                      {family} Collection
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile Footer Drawer with Social Channels */}
            <div className="p-4 border-t border-[#EFE8E1] bg-[#FAF7F2] space-y-3">
              <a
                href={buildWhatsAppChatUrl('Hello Vernox, I would like to order fragrances from your collection.', whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-[#25D366] text-white py-2.5 rounded-xl text-xs font-semibold shadow-xs hover:bg-[#20ba59] transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Order via WhatsApp ({displayWhatsappNumber})</span>
              </a>

              {/* Social Channels */}
              <div className="flex items-center justify-center gap-2 pt-1">
                <a
                  href={facebookUrl || 'https://www.facebook.com/Varnoxbd/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2] hover:text-white py-2 rounded-xl text-xs font-semibold transition-all border border-[#1877F2]/20"
                >
                  <FacebookIcon className="w-3.5 h-3.5" />
                  <span>Facebook</span>
                </a>

                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 bg-[#E4405F]/10 text-[#E4405F] hover:bg-[#E4405F] hover:text-white py-2 rounded-xl text-xs font-semibold transition-all border border-[#E4405F]/20"
                  >
                    <InstagramIcon className="w-3.5 h-3.5" />
                    <span>Instagram</span>
                  </a>
                )}

              </div>

              <div className="flex items-center justify-between text-[11px] text-[#6B6864] pt-1">
                <span>Dhaka, Bangladesh</span>
                <Link
                  href="/admin"
                  className="text-[#BA8E42] hover:underline font-semibold"
                >
                  Admin Portal →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* Global Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
