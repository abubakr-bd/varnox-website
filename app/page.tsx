import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, MessageCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import {
  getProducts,
  getCategories,
  getReviews,
  getHomepageConfig,
  getSettings,
} from '@/lib/data/store';
import { buildWhatsAppChatUrl, formatBDT } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const ORDER_STEPS = [
  {
    title: 'Message us on WhatsApp',
    text: 'Tap any Order button. The message is already written for you.',
  },
  {
    title: 'Confirm your details',
    text: 'Send your name, address and phone number. We confirm the order.',
  },
  {
    title: 'Pay when it arrives',
    text: 'Cash on delivery, anywhere in Bangladesh.',
  },
];

export default async function HomePage() {
  const [products, categories, reviews, homepage, settings] = await Promise.all([
    getProducts(false),
    getCategories(false),
    getReviews(false),
    getHomepageConfig(),
    getSettings(),
  ]);

  const hero = homepage.hero;
  const offer = homepage.offer;
  const activeReviews = reviews.filter((r) => r.isActive);

  // Only categories that actually have products — no empty tiles.
  const shopCategories = categories
    .map((cat) => {
      const items = products.filter(
        (p) =>
          p.category.toLowerCase() === cat.name.toLowerCase() ||
          p.category.toLowerCase() === cat.slug.toLowerCase()
      );
      return { ...cat, count: items.length, image: cat.image || items[0]?.thumbnail || items[0]?.images[0] || '' };
    })
    .filter((cat) => cat.count > 0);

  const navCategories = shopCategories.map((c) => ({ name: c.name, slug: c.slug }));

  const featured = products.filter((p) => p.isFeatured);
  const featuredList = featured.length > 0 ? featured : products.slice(0, 4);
  const rest = products.filter((p) => !featuredList.some((f) => f.id === p.id));

  const heroPrice = hero?.price || (products[0] ? formatBDT(products[0].price) : '');

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF6EF] text-[#171412]">
      <Navbar
        announcementText={homepage.announcement?.text}
        announcementEnabled={homepage.announcement?.enabled}
        whatsappNumber={settings.whatsappNumber}
        displayWhatsappNumber={settings.displayWhatsappNumber}
        logoUrl={settings.logoUrl}
        categories={navCategories}
      />

      <main className="flex-1">
        {/* HERO BANNER — editable in Admin > Homepage */}
        {hero?.enabled && (
          <section className="bg-[#171412] text-white">
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2">
              <div className="flex flex-col justify-center px-5 py-10 sm:px-8 md:py-16 order-2 md:order-1 min-w-0">
                <h1 className="font-serif text-4xl sm:text-5xl font-medium leading-[1.1] break-words">
                  {hero.title}
                </h1>
                <p className="mt-4 text-base sm:text-lg text-white/70 leading-relaxed max-w-md">
                  {hero.subtitle}
                </p>
                {heroPrice && (
                  <p className="mt-6 text-3xl font-semibold text-[#D9B96A] tabular-nums">
                    {heroPrice}
                  </p>
                )}
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <Link
                    href={hero.buttonLink || '/shop'}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#BA8E42] px-6 text-base font-semibold text-[#171412] transition-colors hover:bg-[#D9B96A]"
                  >
                    {hero.buttonText || 'Shop now'}
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link
                    href="/shop"
                    className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/25 px-6 text-base font-medium text-white transition-colors hover:border-white/60"
                  >
                    View all products
                  </Link>
                </div>
                <p className="mt-5 text-sm text-white/55">
                  Cash on delivery. Delivery across Bangladesh.
                </p>
              </div>
              <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[480px] order-1 md:order-2">
                <Image
                  src={hero.image}
                  alt={hero.title}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </section>
        )}

        {/* SHOP BY CATEGORY */}
        {homepage.sections?.categoriesEnabled && shopCategories.length > 0 && (
          <section id="categories" className="scroll-mt-20">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-serif text-3xl sm:text-4xl font-medium">
                  Shop by category
                </h2>
                <Link
                  href="/shop"
                  className="shrink-0 py-1.5 text-sm font-medium underline decoration-[#BA8E42] decoration-2 underline-offset-4 hover:text-[#9E7730]"
                >
                  All products
                </Link>
              </div>
              <div
                className={`mt-8 grid gap-5 ${
                  shopCategories.length === 1
                    ? 'grid-cols-1'
                    : 'grid-cols-2 lg:grid-cols-4'
                }`}
              >
                {shopCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${encodeURIComponent(cat.name)}`}
                    className="group relative block overflow-hidden rounded-xl border border-[#E3D7C3] bg-white"
                  >
                    <span
                      className={`relative block w-full bg-[#F3EDE2] ${
                        shopCategories.length === 1 ? 'aspect-[21/9] sm:aspect-[3/1]' : 'aspect-[4/3]'
                      }`}
                    >
                      {cat.image && (
                        <Image
                          src={cat.image}
                          alt={cat.name}
                          fill
                          sizes="(max-width: 640px) 100vw, 50vw"
                          className="object-cover"
                        />
                      )}
                    </span>
                    <span className="flex items-center justify-between gap-3 p-4 sm:p-5">
                      <span>
                        <span className="block font-serif text-xl font-medium">{cat.name}</span>
                        <span className="mt-0.5 block text-sm text-[#6F675C]">
                          {cat.count} {cat.count === 1 ? 'product' : 'products'}
                        </span>
                      </span>
                      <ArrowRight className="w-5 h-5 shrink-0 text-[#9E7730]" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FEATURED PRODUCTS */}
        {featuredList.length > 0 && (
          <section className="bg-white border-y border-[#E3D7C3]">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-serif text-3xl sm:text-4xl font-medium">
                  Featured products
                </h2>
                <Link
                  href="/shop"
                  className="shrink-0 py-1.5 text-sm font-medium underline decoration-[#BA8E42] decoration-2 underline-offset-4 hover:text-[#9E7730]"
                >
                  View all products
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {featuredList.map((product, i) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    whatsappNumber={settings.whatsappNumber}
                    source="home_featured"
                    priority={i === 0}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* MORE PRODUCTS — only when there are products beyond featured */}
        {rest.length > 0 && (
          <section>
            <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-serif text-3xl sm:text-4xl font-medium">
                  More from the shop
                </h2>
                <Link
                  href="/shop"
                  className="shrink-0 py-1.5 text-sm font-medium underline decoration-[#BA8E42] decoration-2 underline-offset-4 hover:text-[#9E7730]"
                >
                  View all products
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {rest.slice(0, 8).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    whatsappNumber={settings.whatsappNumber}
                    source="home_more"
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* OFFER POSTER — editable in Admin > Homepage */}
        {offer?.enabled && offer.image && (
          <section className="bg-[#171412] text-white">
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2">
              <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[360px]">
                <Image
                  src={offer.image}
                  alt={offer.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col justify-center px-5 py-10 sm:px-8 min-w-0">
                <h2 className="font-serif text-3xl sm:text-4xl font-medium break-words">
                  {offer.title}
                </h2>
                <p className="mt-3 text-base text-white/70 leading-relaxed max-w-md">
                  {offer.text}
                </p>
                {offer.price && (
                  <p className="mt-5 text-2xl font-semibold text-[#D9B96A] tabular-nums">
                    {offer.price}
                  </p>
                )}
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <Link
                    href={offer.buttonLink || '/shop'}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#BA8E42] px-6 text-base font-semibold text-[#171412] transition-colors hover:bg-[#D9B96A]"
                  >
                    {offer.buttonText || 'Shop now'}
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <a
                    href={buildWhatsAppChatUrl(
                      'Hello VARNOX, I want to place an order.',
                      settings.whatsappNumber
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-6 text-base font-semibold text-[#0B2E18] transition-colors hover:bg-[#1FBE5B]"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Order on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* HOW TO ORDER */}
        <section id="how-to-order" className="scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
            <h2 className="font-serif text-3xl sm:text-4xl font-medium">How to order</h2>
            <ol className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6">
              {ORDER_STEPS.map((step, i) => (
                <li key={step.title} className="border-t-2 border-[#BA8E42] pt-4">
                  <p className="text-sm font-semibold text-[#9E7730]">Step {i + 1}</p>
                  <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-sm text-[#6F675C] leading-relaxed">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* TRUST — plain list, editable in Admin > Homepage */}
        {homepage.sections?.whyVarnoxEnabled && homepage.whyVarnox?.length > 0 && (
          <section className="bg-white border-t border-[#E3D7C3]">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12">
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
                {homepage.whyVarnox.map((item) => (
                  <li key={item.title}>
                    <h3 className="text-base font-semibold">{item.title}</h3>
                    <p className="mt-1 text-sm text-[#6F675C] leading-relaxed">
                      {item.description}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* REVIEWS — only when real reviews exist in admin */}
        {homepage.sections?.reviewsEnabled && activeReviews.length > 0 && (
          <section className="border-t border-[#E3D7C3]">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
              <h2 className="font-serif text-3xl sm:text-4xl font-medium">
                What customers say
              </h2>
              <ul className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                {activeReviews.slice(0, 3).map((rev) => (
                  <li key={rev.id} className="border-t border-[#E3D7C3] pt-4">
                    <p className="text-base leading-relaxed">“{rev.review}”</p>
                    <p className="mt-3 text-sm text-[#6F675C]">
                      {rev.name}
                      {rev.productName ? ` · ${rev.productName}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>

      <Footer settings={settings} categories={navCategories} />
    </div>
  );
}
