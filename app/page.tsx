import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MessageCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  getProducts,
  getReviews,
  getHomepageConfig,
  getSettings,
} from '@/lib/data/store';
import { buildWhatsAppOrderUrl, formatBDT } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// The four scents in the kit. Names only — no invented notes.
const SCENTS = [
  'HAWAS FIRE',
  'Stronger With You Intensely',
  'Khamrah',
  'Afnan 9PM',
];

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
  const [products, reviews, homepage, settings] = await Promise.all([
    getProducts(false),
    getReviews(false),
    getHomepageConfig(),
    getSettings(),
  ]);

  const kit =
    products.find((p) => p.slug === 'varnox-discovery-kit') || products[0];
  const activeReviews = reviews.filter((r) => r.isActive);
  const hero = homepage.hero;
  const priceLabel = hero?.price || (kit ? formatBDT(kit.price) : '৳399');
  const orderUrl = kit
    ? buildWhatsAppOrderUrl({
        productName: kit.name,
        price: kit.price,
        size: kit.size,
        quantity: 1,
        sku: kit.sku,
        whatsappNumber: settings.whatsappNumber,
      })
    : `https://wa.me/${settings.whatsappNumber}`;

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF6EF] text-[#171412]">
      <Navbar
        announcementText={homepage.announcement?.text}
        announcementEnabled={homepage.announcement?.enabled}
        whatsappNumber={settings.whatsappNumber}
        displayWhatsappNumber={settings.displayWhatsappNumber}
        logoUrl={settings.logoUrl}
      />

      <main className="flex-1">
        {/* HERO — one product, one price, one next step.
            Title, subtitle, price and image are editable in Admin > Homepage. */}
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
                <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-3xl font-semibold text-[#D9B96A] tabular-nums">
                    {priceLabel}
                  </span>
                  <span className="text-sm text-white/60">
                    4 × 3.5ml roll-on bottles, 14ml total
                  </span>
                </p>
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <a
                    href={orderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-6 text-base font-semibold text-[#0B2E18] transition-colors hover:bg-[#1FBE5B]"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Order on WhatsApp
                  </a>
                  <a
                    href="#inside"
                    className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/25 px-6 text-base font-medium text-white transition-colors hover:border-white/60"
                  >
                    See what&apos;s inside
                  </a>
                </div>
                <p className="mt-5 text-sm text-white/55">
                  Cash on delivery. Delivery across Bangladesh.
                </p>
              </div>
              <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[520px] order-1 md:order-2">
                <Image
                  src={hero.image}
                  alt="VARNOX Discovery Kit — four roll-on bottles"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </section>
        )}

        {/* WHAT'S INSIDE */}
        <section id="inside" className="scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
            <h2 className="font-serif text-3xl sm:text-4xl font-medium">
              What&apos;s inside the kit
            </h2>
            <p className="mt-3 text-base text-[#6F675C] max-w-xl leading-relaxed">
              Four roll-on bottles, 3.5ml each. Try all four on your skin,
              then order the one you like in a bigger size.
            </p>
            <ul className="mt-8 border-t border-[#E3D7C3]">
              {SCENTS.map((name) => (
                <li
                  key={name}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[#E3D7C3] py-4"
                >
                  <span className="font-serif text-xl sm:text-2xl">{name}</span>
                  <span className="text-sm text-[#6F675C]">3.5ml roll-on</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-[#6F675C]">
              Total 14ml. Want to know more about a scent before ordering?
              Ask us on WhatsApp.
            </p>
          </div>
        </section>

        {/* PRICE + ORDER */}
        <section className="bg-white border-y border-[#E3D7C3]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium">
                {homepage.finalCta?.title || 'Try all four scents first'}
              </h2>
              <p className="mt-3 text-base text-[#6F675C] leading-relaxed max-w-md">
                {homepage.finalCta?.subtitle ||
                  'One kit, four scents. No need to guess which perfume suits you.'}
              </p>
            </div>
            <div className="md:justify-self-end w-full max-w-sm">
              <p className="flex items-baseline justify-between border-b border-[#E3D7C3] pb-3">
                <span className="text-base">VARNOX Discovery Kit</span>
                <span className="text-2xl font-semibold tabular-nums">
                  {priceLabel}
                </span>
              </p>
              <p className="flex items-baseline justify-between border-b border-[#E3D7C3] py-3 text-sm text-[#6F675C]">
                <span>Size</span>
                <span>4 × 3.5ml roll-on</span>
              </p>
              <p className="flex items-baseline justify-between border-b border-[#E3D7C3] py-3 text-sm text-[#6F675C]">
                <span>Payment</span>
                <span>Cash on delivery</span>
              </p>
              <a
                href={orderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-6 text-base font-semibold text-[#0B2E18] transition-colors hover:bg-[#1FBE5B]"
              >
                <MessageCircle className="w-5 h-5" />
                Order on WhatsApp
              </a>
              {kit && (
                <Link
                  href={`/product/${kit.slug}`}
                  className="mt-3 flex min-h-11 w-full items-center justify-center text-sm font-medium text-[#171412] underline decoration-[#BA8E42] decoration-2 underline-offset-4 hover:text-[#9E7730]"
                >
                  View product details
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* HOW TO ORDER */}
        <section id="how-to-order" className="scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
            <h2 className="font-serif text-3xl sm:text-4xl font-medium">
              How to order
            </h2>
            <ol className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6">
              {ORDER_STEPS.map((step, i) => (
                <li key={step.title} className="border-t-2 border-[#BA8E42] pt-4">
                  <p className="text-sm font-semibold text-[#9E7730]">
                    Step {i + 1}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-sm text-[#6F675C] leading-relaxed">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* TRUST — plain list, editable in Admin > Homepage */}
        {homepage.sections?.whyVarnoxEnabled &&
          homepage.whyVarnox?.length > 0 && (
            <section className="bg-[#171412] text-white">
              <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-14">
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
                  {homepage.whyVarnox.map((item) => (
                    <li key={item.title}>
                      <h3 className="text-base font-semibold">{item.title}</h3>
                      <p className="mt-1 text-sm text-white/60 leading-relaxed">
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
          <section>
            <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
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

      <Footer settings={settings} />
    </div>
  );
}
