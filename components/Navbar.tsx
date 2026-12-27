'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, MessageCircle, Search, ShoppingBag, X } from 'lucide-react';
import { useCart } from '@/lib/cart/cart-context';
import { buildWhatsAppChatUrl } from '@/lib/whatsapp';
import SearchModal from '@/components/SearchModal';

export interface NavCategory {
  name: string;
  slug: string;
}

interface NavbarProps {
  announcementText?: string;
  announcementEnabled?: boolean;
  whatsappNumber?: string;
  displayWhatsappNumber?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  logoUrl?: string;
  categories?: NavCategory[];
}

export default function Navbar({
  announcementText = 'Delivery across Bangladesh · Cash on delivery',
  announcementEnabled = true,
  whatsappNumber = '8801777808328',
  logoUrl = '/images/varnox-logo.png',
  categories = [],
}: NavbarProps) {
  const pathname = usePathname();
  const { totalCount, setIsCartOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const links = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop' },
    { label: 'Categories', href: '/#categories' },
    { label: 'How to order', href: '/#how-to-order' },
  ];

  return (
    <>
      {announcementEnabled && announcementText && (
        <div className="bg-[#171412] text-white/75 text-[13px] py-2 px-4 text-center border-b border-white/10">
          {announcementText}
        </div>
      )}

      <header className="sticky top-0 z-40 w-full bg-[#171412] text-white border-b border-[#BA8E42]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-8">
          <div className="flex min-h-16 items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-white/85 hover:bg-white/10 md:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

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
              {links.map((link) => {
                const active =
                  link.href === '/'
                    ? pathname === '/'
                    : pathname === link.href;
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={`text-[15px] py-2 transition-colors ${
                      active ? 'text-[#E8D19F]' : 'text-white/80 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              {categories.length > 1 &&
                categories.slice(0, 3).map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/shop?category=${encodeURIComponent(cat.name)}`}
                    className="text-[15px] py-2 text-white/80 transition-colors hover:text-white"
                  >
                    {cat.name}
                  </Link>
                ))}
            </nav>

            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-11 w-11 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Search products"
              >
                <Search className="w-5 h-5" />
              </button>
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
                  'Hello VARNOX, I want to place an order.',
                  whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden min-[520px]:inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#25D366] px-4 text-sm font-semibold text-[#0B2E18] transition-colors hover:bg-[#1FBE5B]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        {menuOpen && (
          <nav aria-label="Mobile menu" className="border-t border-white/10 px-5 py-3 md:hidden">
            <ul className="divide-y divide-white/10">
              {links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-12 items-center text-base text-white/90"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/shop?category=${encodeURIComponent(cat.name)}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-12 items-center text-base text-white/75"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href={buildWhatsAppChatUrl(
                    'Hello VARNOX, I want to place an order.',
                    whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center gap-2 text-base font-semibold text-[#25D366]"
                >
                  <MessageCircle className="w-5 h-5" /> Order on WhatsApp
                </a>
              </li>
            </ul>
          </nav>
        )}
      </header>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
