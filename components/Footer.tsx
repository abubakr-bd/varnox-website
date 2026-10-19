import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  MessageCircle,
  MapPin,
  Mail,
  Phone,
  Lock,
  Sparkles,
  Share2,
  ExternalLink,
} from 'lucide-react';
import { FacebookIcon, InstagramIcon, TikTokIcon, YouTubeIcon } from '@/components/icons/SocialIcons';
import { StoreSettings } from '@/lib/types';
import { DISPLAY_WHATSAPP_NUMBER, buildWhatsAppChatUrl } from '@/lib/whatsapp';

interface FooterProps {
  settings?: StoreSettings;
}

export default function Footer({ settings }: FooterProps) {
  const whatsappNum = settings?.whatsappNumber || '8801777808328';
  const displayWhatsapp = settings?.displayWhatsappNumber || DISPLAY_WHATSAPP_NUMBER;
  const brandName = settings?.brandName || 'VERNOX';
  const address = settings?.address || 'Banani & Dhanmondi, Dhaka, Bangladesh';
  const email = settings?.email || 'concierge@vernoxbd.com';
  const tagline = settings?.tagline || 'Affordable luxury fragrance discovery. An artisanal fragrance atelier delivering carefully curated extrait de parfums and pure concentrated attars across Bangladesh.';
  const facebookUrl = settings?.facebookUrl || 'https://www.facebook.com/Varnoxbd/';
  const instagramUrl = settings?.instagramUrl || 'https://instagram.com/varnoxbd';
  const logoUrl = settings?.logoUrl || '/images/varnox-logo.png';

  return (
    <footer className="bg-[#1C1917] text-[#FAF7F2] border-t border-[#33302E] mt-auto">
      {/* Brand & Assurance Ribbon */}
      <div className="border-b border-white/10 py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#C87D87]/20 flex items-center justify-center text-[#C87D87] shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-white">Authentic Formulations</h4>
              <p className="text-[11px] text-[#FAF7F2]/60">Pure oil concentrations</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#6B7556]/20 flex items-center justify-center text-[#6B7556] shrink-0">
              <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-white">Direct WhatsApp Order</h4>
              <p className="text-[11px] text-[#FAF7F2]/60">Fast personalized service</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#BA8E42]/20 flex items-center justify-center text-[#BA8E42] shrink-0">
              <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-white">Dhaka & Nationwide</h4>
              <p className="text-[11px] text-[#FAF7F2]/60">Cash on delivery available</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F0C4CB]/20 flex items-center justify-center text-[#F0C4CB] shrink-0">
              <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-white">Transparent Pricing</h4>
              <p className="text-[11px] text-[#FAF7F2]/60">No deceptive markups</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          {/* Brand Column with 3D Gold Claw Logo */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-full overflow-hidden bg-black border border-[#BA8E42]/60 shadow-md shrink-0 flex items-center justify-center">
                <Image
                  src={logoUrl || '/images/varnox-logo.png'}
                  alt="VERNOX Gold Emblem"
                  width={44}
                  height={44}
                  className="object-cover scale-110"
                />
              </div>
              <div>
                <span className="font-serif text-2xl sm:text-3xl tracking-[0.22em] text-white font-medium">
                  {brandName}
                </span>
                <p className="text-[9px] tracking-[0.35em] uppercase text-[#BA8E42] font-semibold">
                  Haute Parfumerie Dhaka
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#FAF7F2]/75 leading-relaxed max-w-sm">
              {tagline}
            </p>

            {/* Social Media Follow Section */}
            <div className="pt-2 space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#BA8E42] block">
                Connect With Us
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#1877F2]/15 hover:bg-[#1877F2] text-white hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium border border-[#1877F2]/30 transition-all"
                    title="Follow on Facebook"
                  >
                    <FacebookIcon className="w-3.5 h-3.5 fill-current" />
                    <span>Facebook</span>
                  </a>
                )}

                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#E4405F]/15 hover:bg-[#E4405F] text-white hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E4405F]/30 transition-all"
                    title="Follow on Instagram"
                  >
                    <InstagramIcon className="w-3.5 h-3.5" />
                    <span>Instagram</span>
                  </a>
                )}

                {settings?.tiktokUrl && (
                  <a
                    href={settings.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg text-xs font-medium border border-white/20 transition-all"
                    title="Follow on TikTok"
                  >
                    <TikTokIcon className="w-3.5 h-3.5 fill-current" />
                    <span>TikTok</span>
                  </a>
                )}

                {settings?.youtubeUrl && (
                  <a
                    href={settings.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#FF0000]/15 hover:bg-[#FF0000] text-white px-3 py-1.5 rounded-lg text-xs font-medium border border-[#FF0000]/30 transition-all"
                    title="Subscribe on YouTube"
                  >
                    <YouTubeIcon className="w-3.5 h-3.5 fill-current" />
                    <span>YouTube</span>
                  </a>
                )}

                {settings?.customSocialLinks?.map((custom) => (
                  <a
                    key={custom.id}
                    href={custom.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-[#BA8E42] text-white px-3 py-1.5 rounded-lg text-xs font-medium border border-white/20 transition-all"
                  >
                    <span>{custom.label}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-1">
              <a
                href={buildWhatsAppChatUrl('Hello Vernox, I would like to consult with your fragrance expert.', whatsappNum)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-[#20ba59] transition-colors shadow-xs"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>WhatsApp Concierge: {displayWhatsapp}</span>
              </a>
            </div>
          </div>

          {/* Catalog Links */}
          <div className="space-y-3">
            <h4 className="font-serif text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#FBEAD6]">
              Collection
            </h4>
            <ul className="space-y-2 text-xs text-[#FAF7F2]/70">
              <li><Link href="/shop" className="hover:text-[#BA8E42] transition-colors">All Fragrances</Link></li>
              <li><Link href="/shop?gender=Men" className="hover:text-[#BA8E42] transition-colors">Men’s Profiles</Link></li>
              <li><Link href="/shop?gender=Women" className="hover:text-[#BA8E42] transition-colors">Women’s Signatures</Link></li>
              <li><Link href="/shop?gender=Unisex" className="hover:text-[#BA8E42] transition-colors">Unisex Blends</Link></li>
              <li><Link href="/shop?category=Attar" className="hover:text-[#BA8E42] transition-colors">Artisanal Attar</Link></li>
              <li><Link href="/shop?badge=bestseller" className="hover:text-[#BA8E42] transition-colors">Best Sellers</Link></li>
            </ul>
          </div>

          {/* Olfactory Discovery */}
          <div className="space-y-3">
            <h4 className="font-serif text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#FBEAD6]">
              By Scent Family
            </h4>
            <ul className="space-y-2 text-xs text-[#FAF7F2]/70">
              <li><Link href="/shop?family=Sweet" className="hover:text-[#BA8E42] transition-colors">Sweet & Gourmand</Link></li>
              <li><Link href="/shop?family=Oud" className="hover:text-[#BA8E42] transition-colors">Wild Agarwood & Oud</Link></li>
              <li><Link href="/shop?family=Woody" className="hover:text-[#BA8E42] transition-colors">Woody & Amber</Link></li>
              <li><Link href="/shop?family=Fresh" className="hover:text-[#BA8E42] transition-colors">Fresh & Aquatic</Link></li>
              <li><Link href="/shop?family=Floral" className="hover:text-[#BA8E42] transition-colors">Floral & Rose</Link></li>
              <li><Link href="/shop?family=Citrus" className="hover:text-[#BA8E42] transition-colors">Sunlit Citrus</Link></li>
            </ul>
          </div>

          {/* Contact & Ordering */}
          <div className="space-y-3">
            <h4 className="font-serif text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#FBEAD6]">
              Atelier & Contact
            </h4>
            <ul className="space-y-2.5 text-xs text-[#FAF7F2]/75">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#BA8E42] shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                <a href={`tel:+${whatsappNum}`} className="hover:text-[#25D366]">
                  {displayWhatsapp}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#E5BCA9] shrink-0" />
                <span>{email}</span>
              </li>
              <li className="pt-2 text-[11px] text-[#FAF7F2]/50">
                Delivery: 24h within Dhaka, 48-72h nationwide via COD.
              </li>
            </ul>
          </div>
        </div>


        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#FAF7F2]/60">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
            <p>© {new Date().getFullYear()} {brandName} Bangladesh. All rights reserved.</p>
            <span className="hidden sm:inline text-white/20">•</span>
            <p className="text-[11px] text-[#FAF7F2]/70">
              Developed by{' '}
              <span className="text-white font-medium">Abu Bakr Siddiq</span>,{' '}
              <a
                href="https://www.motionly.media"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#BA8E42] hover:text-[#e2b05b] font-medium transition-colors underline decoration-[#BA8E42]/40 hover:decoration-[#BA8E42]"
              >
                Motionly Media (www.motionly.media)
              </a>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-[#FAF7F2]/60">Direct WhatsApp Checkout • Cash on Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
