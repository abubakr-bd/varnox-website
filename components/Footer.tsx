import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MessageCircle } from 'lucide-react';
import { StoreSettings } from '@/lib/types';
import { DISPLAY_WHATSAPP_NUMBER, buildWhatsAppChatUrl } from '@/lib/whatsapp';

interface FooterProps {
  settings?: StoreSettings;
  categories?: { name: string; slug: string }[];
}

export default function Footer({ settings, categories = [] }: FooterProps) {
  const whatsappNum = settings?.whatsappNumber || '8801777808328';
  const displayWhatsapp =
    settings?.displayWhatsappNumber || DISPLAY_WHATSAPP_NUMBER;
  const brandName = settings?.brandName || 'VARNOX';
  const logoUrl = settings?.logoUrl || '/images/varnox-logo.png';
  const facebookUrl = settings?.facebookUrl;
  const instagramUrl = settings?.instagramUrl;

  return (
    <footer className="bg-[#171412] text-white mt-auto">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="relative w-10 h-10 rounded-full overflow-hidden bg-black border border-[#BA8E42]/50 shrink-0">
                <Image
                  src={logoUrl}
                  alt="VARNOX logo"
                  width={40}
                  height={40}
                  className="object-cover scale-110"
                />
              </span>
              <span className="font-serif text-2xl font-medium tracking-[0.18em] text-[#E8D19F]">
                {brandName}
              </span>
            </div>
            <p className="mt-4 text-sm text-white/60 leading-relaxed max-w-xs">
              Perfumes delivered across Bangladesh. Order on WhatsApp, pay cash
              on delivery.
            </p>
            {(facebookUrl || instagramUrl) && (
              <p className="mt-4 flex gap-4 text-sm">
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/75 underline decoration-[#BA8E42] underline-offset-4 hover:text-white"
                  >
                    Facebook
                  </a>
                )}
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/75 underline decoration-[#BA8E42] underline-offset-4 hover:text-white"
                  >
                    Instagram
                  </a>
                )}
              </p>
            )}
          </div>

          <nav aria-label="Footer">
            <h3 className="text-sm font-semibold text-white/50">Shop</h3>
            <ul className="mt-3 space-y-1 text-[15px]">
              <li>
                <Link href="/" className="inline-block py-1.5 text-white/85 hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="inline-block py-1.5 text-white/85 hover:text-white">
                  All products
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/shop?category=${encodeURIComponent(cat.name)}`}
                    className="inline-block py-1.5 text-white/85 hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/#how-to-order"
                  className="inline-block py-1.5 text-white/85 hover:text-white"
                >
                  How to order
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-semibold text-white/50">Order</h3>
            <a
              href={buildWhatsAppChatUrl(
                'Hello VARNOX, I want to place an order.',
                whatsappNum
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#25D366] px-4 text-[15px] font-semibold text-[#0B2E18] transition-colors hover:bg-[#1FBE5B]"
            >
              <MessageCircle className="w-4.5 h-4.5" />
              WhatsApp {displayWhatsapp}
            </a>
            <p className="mt-4 text-sm text-white/60 leading-relaxed">
              Delivery across Bangladesh.
              <br />
              Cash on delivery available.
            </p>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between text-[13px] text-white/45">
          <p>
            © {new Date().getFullYear()} {brandName} Bangladesh. All rights
            reserved.
          </p>
          <p>
            Developed by Abu Bakr Siddiq,{' '}
            <a
              href="https://www.motionly.media"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#D9B96A] hover:underline"
            >
              Motionly Media
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
