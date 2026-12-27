import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Sparkles,
  ShieldCheck,
  MessageCircle,
  HeartHandshake,
  Star,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import ScrollToTop from '@/components/ScrollToTop';
import {
  getProducts,
  getCategories,
  getReviews,
  getHomepageConfig,
  getSettings,
} from '@/lib/data/store';
import { buildWhatsAppChatUrl } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const TRUST_ICONS: Record<string, React.ReactNode> = {
  Sparkles: <Sparkles className="w-6 h-6 text-[#BA8E42] mb-1.5" />,
  ShieldCheck: <ShieldCheck className="w-6 h-6 text-[#BA8E42] mb-1.5" />,
  MessageCircle: <MessageCircle className="w-6 h-6 text-[#25D366] mb-1.5 fill-[#25D366]" />,
  HeartHandshake: <HeartHandshake className="w-6 h-6 text-[#BA8E42] mb-1.5" />,
};

export default async function HomePage() {
  const [products, categories, reviews, homepage, settings] = await Promise.all([
    getProducts(false),
    getCategories(false),
    getReviews(false),
    getHomepageConfig(),
    getSettings(),
  ]);

  const featuredProducts = products.filter((p) => p.isFeatured || p.isBestSeller);
  const shownProducts = featuredProducts.length > 0 ? featuredProducts : products;
  const activeReviews = reviews.filter((r) => r.isActive);
  const hero = homepage.hero;

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F5F2]">
      <Navbar
        announcementText={homepage.announcement?.text}
        announcementEnabled={homepage.announcement?.enabled}
        whatsappNumber={settings.whatsappNumber}
        displayWhatsappNumber={settings.displayWhatsappNumber}
        facebookUrl={settings.facebookUrl}
        instagramUrl={settings.instagramUrl}
        logoUrl={settings.logoUrl}
      />

      <main className="flex-1 space-y-5 sm:space-y-8 pt-3 sm:pt-5 pb-12">
        {/* HERO: VARNOX Discovery Kit (editable in Admin > Homepage) */}
        {hero?.enabled && (
          <section className="px-3 sm:px-4">
            <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#141210] text-white shadow-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2">
                <div className="flex flex-col justify-center gap-3 p-6 sm:p-10 order-2 sm:order-1 min-w-0">
                  {hero.badge && (
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-[#BA8E42]">
                      {hero.badge}
                    </span>
                  )}
                  <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium leading-tight break-words">
                    {hero.title}
                  </h1>
                  <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                    {hero.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    <Link
                      href={hero.buttonLink || '/shop'}
                      className="inline-flex items-center justify-center gap-2 bg-[#BA8E42] hover:bg-[#a67c33] text-white px-6 py-3 rounded-xl text-sm font-semibold transition-colors"
                    >
                      <span>{hero.buttonText || 'Explore Discovery Kit'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    {hero.price && (
                      <span className="text-xl sm:text-2xl font-bold text-[#E8D19F]">
                        {hero.price}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-white/50">
                    4 × 3.5ml roll-on bottles (Total 14ml) • Cash on delivery across Bangladesh
                  </p>
                </div>
                <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-[360px] order-1 sm:order-2">
                  <Image
                    src={hero.image}
                    alt={hero.badge || 'VARNOX Discovery Kit'}
                    fill
                    priority
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* FEATURED PRODUCT */}
        {homepage.sections?.bestSellersEnabled && shownProducts.length > 0 && (
          <section className="px-3 sm:px-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#BA8E42]">
                  Featured Product
                </span>
                <h2 className="font-serif text-lg sm:text-2xl font-medium text-[#1C1917] mt-0.5">
                  Start with the Discovery Kit
                </h2>
              </div>
              <Link
                href="/shop"
                className="text-xs font-semibold text-[#BA8E42] hover:underline flex items-center gap-0.5 shrink-0"
              >
                <span>View more</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-md sm:max-w-none">
              {shownProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={settings.whatsappNumber}
                  source="homepage_featured"
                />
              ))}
            </div>
          </section>
        )}

        {/* CATEGORIES */}
        {homepage.sections?.categoriesEnabled && categories.length > 0 && (
          <section className="px-3 sm:px-4 pt-2">
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#BA8E42]">
                    Explore Catalog
                  </span>
                  <h2 className="font-serif text-lg sm:text-2xl font-medium text-[#1C1917] mt-0.5">
                    Shop by Category
                  </h2>
                </div>
                <Link
                  href="/shop"
                  className="text-xs font-semibold text-[#BA8E42] hover:underline flex items-center gap-0.5 shrink-0"
                >
                  <span>All Categories</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${encodeURIComponent(cat.slug || cat.name)}`}
                    className="group flex flex-col items-center text-center p-3 rounded-xl bg-[#FAF7F2] border border-[#EFE8E1] hover:border-[#BA8E42] transition-all"
                  >
                    <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-white shadow-2xs mb-2 shrink-0">
                      <Image
                        src={cat.image || 'https://placehold.co/100'}
                        alt={cat.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform"
                        sizes="64px"
                      />
                    </div>
                    <span className="text-[11px] sm:text-xs font-semibold text-[#1C1917] leading-tight break-words group-hover:text-[#BA8E42]">
                      {cat.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TRUST (editable in Admin > Homepage) */}
        {homepage.sections?.whyVarnoxEnabled && homepage.whyVarnox?.length > 0 && (
          <section className="px-3 sm:px-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
              {homepage.whyVarnox.map((pillar, i) => (
                <div
                  key={i}
                  className="bg-white p-3.5 sm:p-4 rounded-xl border border-gray-100 text-center flex flex-col items-center min-w-0"
                >
                  {TRUST_ICONS[pillar.icon] || TRUST_ICONS.Sparkles}
                  <h4 className="text-xs sm:text-sm font-bold text-[#1C1917] leading-snug break-words">
                    {pillar.title}
                  </h4>
                  <p className="text-[10px] sm:text-[11px] text-gray-500 mt-0.5 leading-snug break-words">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* REVIEWS: only real reviews added in admin; honest empty state otherwise */}
        {homepage.sections?.reviewsEnabled && (
          <section className="px-3 sm:px-4">
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#BA8E42]">
                Customer Reviews
              </span>
              <h3 className="font-serif text-lg sm:text-2xl font-medium text-[#1C1917]">
                What customers say
              </h3>
              {activeReviews.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                  {activeReviews.slice(0, 3).map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EFE8E1] text-xs flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-1 text-[#BA8E42] mb-1.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < rev.rating
                                  ? 'fill-[#BA8E42] text-[#BA8E42]'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-[#1C1917] italic text-[11px] sm:text-xs leading-relaxed">
                          “{rev.review}”
                        </p>
                      </div>
                      <div className="mt-3 pt-2 border-t border-gray-200/60 flex items-center justify-between gap-2 text-[10px] text-gray-600">
                        <span className="font-semibold text-[#1C1917]">{rev.name}</span>
                        <span className="text-right">{rev.productName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-gray-500 mt-2">
                  Customer reviews coming soon. Ordered from us? Share your experience on
                  WhatsApp and we will feature it here with your permission.
                </p>
              )}
            </div>
          </section>
        )}

        {/* FINAL CTA */}
        {homepage.sections?.finalCtaEnabled && (
          <section className="px-3 sm:px-4 pt-2">
            <div className="bg-[#141210] rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-center text-white">
              <span className="font-serif text-xs font-semibold uppercase tracking-[0.25em] text-[#BA8E42]">
                VARNOX Discovery Kit
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium mt-1 break-words">
                {homepage.finalCta?.title || 'Try all four scents first.'}
              </h2>
              <p className="text-xs sm:text-sm text-white/70 mt-2 max-w-md mx-auto">
                {homepage.finalCta?.subtitle ||
                  'Order the VARNOX Discovery Kit on WhatsApp and pay cash on delivery.'}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
                <Link
                  href={homepage.finalCta?.primaryButtonLink || '/shop'}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#BA8E42] hover:bg-[#a67c33] text-white px-7 py-3 rounded-xl text-xs font-semibold transition-all"
                >
                  <span>{homepage.finalCta?.primaryButtonText || 'Explore Discovery Kit'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href={buildWhatsAppChatUrl(
                    'Hello VARNOX, I would like to order or ask a question.',
                    settings.whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-6 py-3 rounded-xl text-xs font-semibold transition-all"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>{homepage.finalCta?.secondaryButtonText || 'Chat on WhatsApp'}</span>
                </a>
              </div>
            </div>
          </section>
        )}
      </main>

      <ScrollToTop />
      <Footer settings={settings} />
    </div>
  );
}
