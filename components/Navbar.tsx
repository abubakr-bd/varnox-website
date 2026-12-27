'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { MessageCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '@/lib/cart/cart-context';
import { buildWhatsAppChatUrl } from '@/lib/whatsapp';

interface NavbarProps {
  announcementText?: string;
  announcementEnabled?: boolean;
  whatsappNumber?: string;
  displayWhatsappNumber?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  logoUrl?: string;
}

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'How to order', href: '/#how-to-order' },
];

export default function Navbar({
  announcementText = 'Delivery across Bangladesh · Cash on delivery',
  announcementEnabled = true,
  whatsappNumber = '8801777808328',
  logoUrl = '/images/varnox-logo.png',
}: NavbarProps) {
  const pathname = usePathname();
  const { totalCount, setIsCartOpen } = useCart();

  return (
    <>
      {announcementEnabled && announcementText && (
        <div className="bg-[#171412] text-white/75 text-[13px] py-2 px-4 text-center border-b border-white/10">
          {announcementText}
        </div>
      )}

      <header className="sticky top-0 z-40 w-full bg-[#171412] text-white border-b border-[#BA8E42]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-8">
          <div className="flex min-h-16 items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <span className="relative w-9 h-9 rounded-full overflow-hidden bg-black border border-[#BA8E42]/50 shrink-0">
                <Image
                  src={logoUrl || '/images/varnox-logo.png'}
                  alt="VARNOX logo"
                  width={36}
                  height={36}
                  priority
                  className="object-cover scale-110"
                />
              </span>
              <span className="font-serif text-xl sm:text-2xl font-medium tracking-[0.18em] text-[#E8D19F] leading-none">
                VARNOX
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-7" aria-label="Main">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === '/'
                    ? pathname === '/'
                    : pathname === link.href;
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={`text-[15px] py-2 transition-colors ${
                      isActive
                        ? 'text-[#E8D19F]'
                        : 'text-white/80 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="relative flex h-11 w-11 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                aria-label={`Open bag, ${totalCount} items`}
              >
                <ShoppingBag className="w-5 h-5" />
                {totalCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#BA8E42] px-1 text-[10px] font-bold text-black">
                    {totalCount}
                  </span>
                )}
              </button>
              <a
                href={buildWhatsAppChatUrl(
                  'Hello VARNOX, I want to order the Discovery Kit (৳399).',
                  whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#25D366] px-3.5 sm:px-5 text-sm sm:text-[15px] font-semibold text-[#0B2E18] transition-colors hover:bg-[#1FBE5B]"
              >
                <MessageCircle className="w-4.5 h-4.5 shrink-0" />
                <span className="hidden min-[430px]:inline">Order on WhatsApp</span>
                <span className="min-[430px]:hidden">Order</span>
              </a>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
