'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, MessageCircle, Search, ShoppingBag } from 'lucide-react';
import { useCart } from '@/lib/cart/cart-context';
import { buildWhatsAppChatUrl } from '@/lib/whatsapp';
import SearchModal from '@/components/SearchModal';

interface MobileBottomNavProps {
  whatsappNumber?: string;
}

// Standard shop tabs on mobile. Product pages use the sticky price + order
// bar instead, so there is one order affordance at a time.
export default function MobileBottomNav({
  whatsappNumber = '8801777808328',
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const { totalCount, setIsCartOpen } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);

  if (pathname?.startsWith('/admin') || pathname?.startsWith('/product/')) {
    return null;
  }

  const tab =
    'relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs';

  return (
    <>
      <nav
        aria-label="Mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#171412] text-white border-t border-[#BA8E42]/30 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5">
          <Link href="/" className={`${tab} ${pathname === '/' ? 'text-[#E8D19F]' : 'text-white/70'}`}>
            <Home className="w-5 h-5" />
            Home
          </Link>
          <Link
            href="/shop"
            className={`${tab} ${pathname === '/shop' ? 'text-[#E8D19F]' : 'text-white/70'}`}
          >
            <LayoutGrid className="w-5 h-5" />
            Shop
          </Link>
          <button type="button" onClick={() => setSearchOpen(true)} className={`${tab} text-white/70`}>
            <Search className="w-5 h-5" />
            Search
          </button>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className={`${tab} text-white/70`}
            aria-label={`Open bag, ${totalCount} items`}
          >
            <ShoppingBag className="w-5 h-5" />
            Bag
            {totalCount > 0 && (
              <span className="absolute top-1.5 right-[calc(50%-18px)] flex h-4 min-w-4 items-center justify-center rounded-full bg-[#BA8E42] px-1 text-[10px] font-bold text-black">
                {totalCount}
              </span>
            )}
          </button>
          <a
            href={buildWhatsAppChatUrl('Hello VARNOX, I want to place an order.', whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${tab} font-semibold text-[#25D366]`}
          >
            <MessageCircle className="w-5 h-5" />
            WhatsApp
          </a>
        </div>
      </nav>
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
