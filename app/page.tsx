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
import PromoBanner from '@/components/PromoBanner';
import ProductSectionCarousel from '@/components/ProductSectionCarousel';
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

export default async function HomePage() {
  const [products, categories, reviews, homepage, settings] = await Promise.all([
    getProducts(false),
    getCategories(false),
    getReviews(false),
    getHomepageConfig(),
    getSettings(),
  ]);

  // Dynamic collections filtered by live admin flags and categories
  const bestSellers = products.filter((p) => p.isBestSeller);
  const newArrivals = products.filter((p) => p.isNew || p.gender === 'Women');
  const royalOudProducts = products.filter((p) => p.category === 'Attar' || p.fragranceFamily === 'Oud');
  const featuredReviews = reviews.filter((r) => r.isFeatured && r.isActive);

  // Extract hero script flourish word from badge or title
  const heroBadge = homepage.hero?.badge || 'Sweet';
  const heroScriptWord = heroBadge.split(' ')[0] || 'Sweet';
  const heroSubTitle = homepage.hero?.title || 'COLLECTION';
  const heroTagline = homepage.hero?.subtitle || 'PREMIUM PERFUME OIL • EXTRAIT';
  const heroImage = homepage.hero?.image || 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=800&auto=format&fit=crop';
  const heroLink = homepage.hero?.buttonLink || '/shop';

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
        {/* ========================================================
            HERO / TOP PROMO BANNER (Synced with Admin Homepage Hero)
        ======================================================== */}
        {homepage.hero?.enabled && (
          <section className="space-y-3">
            <PromoBanner
              scriptWord={heroScriptWord}
              subTitle={heroSubTitle}
              tagline={heroTagline}
              features={['SKIN SAFE • ALCOHOL FREE', 'LONG LASTING 8-12 HOURS']}
              imageUrl={heroImage}
              imageAlt={homepage.hero?.title || 'Vernox Collection'}
              href={heroLink}
              theme="amber"
              priority={true}
            />

            {/* Best Sellers Carousel */}
            {homepage.sections?.bestSellersEnabled && (
              <ProductSectionCarousel
                viewMoreHref="/shop?badge=bestseller"
                products={bestSellers.length > 0 ? bestSellers : products.slice(0, 4)}
                whatsappNumber={settings.whatsappNumber}
                source="homepage_bestsellers"
              />
            )}
          </section>
        )}

        {/* ========================================================
            SECTION 2: FEMALE / NEW ARRIVALS (Synced with Admin)
        ======================================================== */}
        {homepage.sections?.newArrivalsEnabled && (
          <section className="space-y-3">
            <PromoBanner
              scriptWord="Female"
              subTitle="COLLECTION"
              tagline="PREMIUM PERFUME OIL • EXTRAIT DE PARFUM"
              features={['VELVET ROSE & BISQUE', 'ROMANTIC ALL-DAY SILLAGE']}
              imageUrl="https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?q=80&w=800&auto=format&fit=crop"
              imageAlt="Female Collection Fragrances"
              href="/shop?gender=Women"
              theme="pink"
            />

            <ProductSectionCarousel
              viewMoreHref="/shop?gender=Women"
              products={newArrivals.length > 0 ? newArrivals : products.slice(2, 6)}
              whatsappNumber={settings.whatsappNumber}
              source="homepage_female_collection"
            />
          </section>
        )}

        {/* ========================================================
            SECTION 3: ROYAL OUD & ARTISANAL ATTAR (Synced with Admin)
        ======================================================== */}
        {homepage.sections?.fragranceDiscoveryEnabled && (
          <section className="space-y-3">
            <PromoBanner
              scriptWord="Royal Oud"
              subTitle="COLLECTION"
              tagline="PURE ATTAR OIL • WILD AGARWOOD"
              features={['100% PURE CONCENTRATED OIL', 'COPPER DISTILLED • 24H TRAIL']}
              imageUrl="https://images.unsplash.com/photo-1547887537-6158d64c35b3?q=80&w=800&auto=format&fit=crop"
              imageAlt="Royal Oud Collection"
              href="/shop?category=Attar"
              theme="emerald"
            />

            <ProductSectionCarousel
              viewMoreHref="/shop?category=Attar"
              products={royalOudProducts.length > 0 ? royalOudProducts : products.slice(3, 7)}
              whatsappNumber={settings.whatsappNumber}
              source="homepage_royal_oud"
            />
          </section>
        )}

        {/* ========================================================
            QUICK CATEGORY DISCOVERY (Synced with Admin Categories)
        ======================================================== */}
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
                  className="text-xs font-semibold text-[#BA8E42] hover:underline flex items-center gap-0.5"
                >
                  <span>All Categories</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${encodeURIComponent(cat.slug || cat.name)}`}
                    className="group flex flex-col items-center text-center p-2 rounded-xl bg-[#FAF7F2] border border-[#EFE8E1] hover:border-[#BA8E42] transition-all"
                  >
                    <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-white shadow-2xs mb-2">
                      <Image
                        src={cat.image || 'https://placehold.co/100'}
                        alt={cat.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform"
                        sizes="64px"
                      />
                    </div>
                    <span className="text-[11px] sm:text-xs font-semibold text-[#1C1917] leading-tight group-hover:text-[#BA8E42]">
                      {cat.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========================================================
            TRUST & VALUE PILLARS (Synced with Admin Why Vernox)
        ======================================================== */}
        {homepage.sections?.whyVernoxEnabled && (
          <section className="px-3 sm:px-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
              <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-gray-100 text-center flex flex-col items-center">
                <ShieldCheck className="w-6 h-6 text-[#BA8E42] mb-1.5" />
                <h4 className="text-xs font-bold text-[#1C1917]">100% Authentic</h4>
                <p className="text-[10px] text-gray-500 mt-0.5">Alcohol-free pure oils</p>
              </div>
              <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-gray-100 text-center flex flex-col items-center">
                <Sparkles className="w-6 h-6 text-[#BA8E42] mb-1.5" />
                <h4 className="text-xs font-bold text-[#1C1917]">Long Lasting</h4>
                <p className="text-[10px] text-gray-500 mt-0.5">8 - 14 hours sillage</p>
              </div>
              <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-gray-100 text-center flex flex-col items-center">
                <MessageCircle className="w-6 h-6 text-[#25D366] mb-1.5 fill-[#25D366]" />
                <h4 className="text-xs font-bold text-[#1C1917]">1-Tap WhatsApp</h4>
                <p className="text-[10px] text-gray-500 mt-0.5">Immediate checkout</p>
              </div>
              <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-gray-100 text-center flex flex-col items-center">
                <HeartHandshake className="w-6 h-6 text-[#BA8E42] mb-1.5" />
                <h4 className="text-xs font-bold text-[#1C1917]">Nationwide COD</h4>
                <p className="text-[10px] text-gray-500 mt-0.5">Cash on delivery BD</p>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================
            SOCIAL PROOF: CUSTOMER REVIEWS (Synced with Admin Reviews)
        ======================================================== */}
        {homepage.sections?.reviewsEnabled && featuredReviews.length > 0 && (
          <section className="px-3 sm:px-4">
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#BA8E42]">
                    Verified Customers
                  </span>
                  <h3 className="font-serif text-lg sm:text-2xl font-medium text-[#1C1917]">
                    Fragrance Reviews
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {featuredReviews.slice(0, 3).map((rev) => (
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
                    <div className="mt-3 pt-2 border-t border-gray-200/60 flex items-center justify-between text-[10px] text-gray-600">
                      <span className="font-semibold text-[#1C1917]">{rev.name}</span>
                      <span>{rev.productName}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========================================================
            FINAL CTA (Synced with Admin Final CTA)
        ======================================================== */}
        {homepage.sections?.finalCtaEnabled && (
          <section className="px-3 sm:px-4 pt-2">
            <div className="bg-gradient-to-r from-[#FBEAD6]/90 via-[#F9EBEE]/80 to-[#FAF7F2] rounded-2xl sm:rounded-3xl p-6 sm:p-10 border border-[#E5BCA9]/60 text-center">
              <span className="font-serif text-xs font-semibold uppercase tracking-[0.25em] text-[#C87D87]">
                Your Fragrance Journey
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917] mt-1">
                {homepage.finalCta?.title || 'Found your scent?'}
              </h2>
              <p className="text-xs sm:text-sm text-[#6B6864] mt-2 max-w-md mx-auto">
                {homepage.finalCta?.subtitle || 'Connect directly with our Dhaka fragrance studio. We will prepare your bottle and answer any note questions on WhatsApp.'}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
                <Link
                  href={homepage.finalCta?.primaryButtonLink || '/shop'}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#1C1917] hover:bg-[#BA8E42] text-white px-7 py-3 rounded-xl text-xs font-semibold transition-all shadow-xs"
                >
                  <span>{homepage.finalCta?.primaryButtonText || 'Shop Fragrances'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <a
                  href={buildWhatsAppChatUrl('Hello Vernox, I would like to order or ask a question.', settings.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-6 py-3 rounded-xl text-xs font-semibold transition-all shadow-xs"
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
