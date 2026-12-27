'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, MessageCircle } from 'lucide-react';
import { buildWhatsAppChatUrl } from '@/lib/whatsapp';

interface MobileBottomNavProps {
  whatsappNumber?: string;
}

// One persistent order affordance on mobile: this bar everywhere except
// product pages, where the sticky price + Order bar takes its place.
export default function MobileBottomNav({
  whatsappNumber = '8801777808328',
}: MobileBottomNavProps) {
  const pathname = usePathname();

  if (pathname?.startsWith('/admin') || pathname?.startsWith('/product/')) {
    return null;
  }

  const items = [
    { label: 'Home', href: '/', icon: Home, active: pathname === '/' },
    {
      label: 'Shop',
      href: '/shop',
      icon: LayoutGrid,
      active: pathname === '/shop',
    },
  ];

  return (
    <nav
      aria-label="Mobile"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#171412] text-white border-t border-[#BA8E42]/30 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3">
        {items.map(({ label, href, icon: Icon, active }) => (
          <Link
            key={label}
            href={href}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs ${
              active ? 'text-[#E8D19F]' : 'text-white/70'
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}
          </Link>
        ))}
        <a
          href={buildWhatsAppChatUrl(
            'Hello VARNOX, I want to order the Discovery Kit (৳399).',
            whatsappNumber
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold text-[#25D366]"
        >
          <MessageCircle className="w-5 h-5" />
          Order
        </a>
      </div>
    </nav>
  );
}
