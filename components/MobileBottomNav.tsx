'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Sparkles,
  ShoppingBag,
  MessageCircle,
  Flame,
  Grid,
} from 'lucide-react';
import { useCart } from '@/lib/cart/cart-context';
import { buildWhatsAppChatUrl } from '@/lib/whatsapp';

interface MobileBottomNavProps {
  whatsappNumber?: string;
}

export default function MobileBottomNav({
  whatsappNumber = '8801777808328',
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const { totalCount, setIsCartOpen } = useCart();

  // Don't show mobile storefront bottom bar on admin pages
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const isHome = pathname === '/';
  const isShop = pathname === '/shop' && !pathname.includes('badge=');
  const isOffers = pathname === '/shop' && (pathname.includes('badge=sale') || pathname.includes('badge=bestseller'));

  const whatsappConsultUrl = buildWhatsAppChatUrl(
    'Hello Vernox, I would like personalized fragrance recommendations.',
    whatsappNumber
  );

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E5BCA9]/60 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] px-2 pt-1.5 pb-2 safe-bottom transition-all duration-300"
    >
      <div className="max-w-md mx-auto flex items-center justify-around">
        {/* 1. Home */}
        <Link
          href="/"
          className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all relative ${
            isHome ? 'text-[#1C1917]' : 'text-[#8A8580] hover:text-[#1C1917]'
          }`}
        >
          <Home className={`w-5 h-5 ${isHome ? 'stroke-[2.4] text-[#BA8E42]' : 'stroke-[1.8]'}`} />
          <span className={`text-[10px] mt-0.5 tracking-tight ${isHome ? 'font-bold text-[#1C1917]' : 'font-medium'}`}>
            Home
          </span>
          {isHome && (
            <span className="w-4 h-[2.5px] bg-[#BA8E42] rounded-full mt-0.5 animate-in fade-in zoom-in duration-200" />
          )}
        </Link>

        {/* 2. All Perfumes / Collection */}
        <Link
          href="/shop"
          className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all relative ${
            isShop ? 'text-[#1C1917]' : 'text-[#8A8580] hover:text-[#1C1917]'
          }`}
        >
          <Grid className={`w-5 h-5 ${isShop ? 'stroke-[2.4] text-[#BA8E42]' : 'stroke-[1.8]'}`} />
          <span className={`text-[10px] mt-0.5 tracking-tight ${isShop ? 'font-bold text-[#1C1917]' : 'font-medium'}`}>
            Perfumes
          </span>
          {isShop && (
            <span className="w-4 h-[2.5px] bg-[#BA8E42] rounded-full mt-0.5 animate-in fade-in zoom-in duration-200" />
          )}
        </Link>

        {/* 3. Offers / Deals */}
        <Link
          href="/shop?badge=bestseller"
          className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all relative ${
            isOffers ? 'text-[#1C1917]' : 'text-[#8A8580] hover:text-[#1C1917]'
          }`}
        >
          <div className="relative">
            <Flame className={`w-5 h-5 ${isOffers ? 'stroke-[2.4] text-[#C87D87]' : 'stroke-[1.8]'}`} />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#C87D87] animate-pulse" />
          </div>
          <span className={`text-[10px] mt-0.5 tracking-tight ${isOffers ? 'font-bold text-[#C87D87]' : 'font-medium'}`}>
            Offers
          </span>
          {isOffers && (
            <span className="w-4 h-[2.5px] bg-[#C87D87] rounded-full mt-0.5 animate-in fade-in zoom-in duration-200" />
          )}
        </Link>

        {/* 4. Cart / Bag with Badge Counter */}
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="flex flex-col items-center py-1 px-2.5 rounded-xl transition-all relative text-[#8A8580] hover:text-[#1C1917] active:scale-95"
          aria-label={`View cart (${totalCount} items)`}
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5 stroke-[1.8]" />
            {/* Live Numeric Badge */}
            <span
              className={`absolute -top-1.5 -right-2 text-[9px] font-bold px-1.5 py-0.2 min-w-[17px] h-[17px] rounded-full flex items-center justify-center transition-all shadow-xs ${
                totalCount > 0
                  ? 'bg-[#1C1917] text-white border border-[#BA8E42]'
                  : 'bg-black/10 text-[#6B6864]'
              }`}
            >
              {totalCount}
            </span>
          </div>
          <span className="text-[10px] mt-0.5 font-medium tracking-tight">
            Bag
          </span>
        </button>

        {/* 5. WhatsApp Concierge */}
        <a
          href={whatsappConsultUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center py-1 px-2.5 rounded-xl transition-all text-[#8A8580] hover:text-[#25D366] active:scale-95"
          title="Direct WhatsApp Help"
        >
          <MessageCircle className="w-5 h-5 stroke-[1.8] text-[#25D366]" />
          <span className="text-[10px] mt-0.5 font-medium tracking-tight text-[#1C1917]">
            Consult
          </span>
        </a>
      </div>
    </nav>
  );
}
