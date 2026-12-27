import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  Sparkles,
  ShieldCheck,
  Truck,
  Heart,
  Share2,
  Clock,
  Wind,
  CheckCircle2,
  MessageCircle,
  Star,
  ChevronRight,
  Layers,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import ProductDetailInteractive from './ProductDetailInteractive';
import {
  getProductBySlug,
  getProducts,
  getReviews,
  getSettings,
} from '@/lib/data/store';
import { formatBDT } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Fragrance Not Found | VARNOX',
    };
  }

  return {
    title: `${product.name} | VARNOX Dhaka`,
    description: product.shortDescription || product.description?.slice(0, 160),
    openGraph: {
      title: `${product.name} - ৳${product.price} | VARNOX`,
      description: product.shortDescription,
      images: [
        {
          url: product.thumbnail || product.images[0],
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product || !product.isActive) {
    notFound();
  }

  const [allProducts, reviews, settings] = await Promise.all([
    getProducts(false),
    getReviews(false),
    getSettings(),
  ]);

  // Related products in the same fragrance family or category
  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id && (p.fragranceFamily === product.fragranceFamily || p.category === product.category))
    .slice(0, 4);

  // Reviews for this fragrance or general featured reviews
  const productReviews = reviews.filter(
    (r) =>
      r.isFeatured ||
      (r.productName && r.productName.toLowerCase().includes(product.name.toLowerCase()))
  );

  const productJsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.name,
    "image": product.images || [product.thumbnail],
    "description": product.shortDescription || product.description,
    "sku": product.sku,
    "brand": {
      "@type": "Brand",
      "name": "VARNOX"
    },
    "offers": {
      "@type": "Offer",
      "url": `https://varnox-website-omega.vercel.app/product/${product.slug}`,
      "priceCurrency": "BDT",
      "price": product.price,
      "availability": product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "itemCondition": "https://schema.org/NewCondition",
      "seller": {
        "@type": "Organization",
        "name": "VARNOX"
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <Navbar
        whatsappNumber={settings.whatsappNumber}
        displayWhatsappNumber={settings.displayWhatsappNumber}
        facebookUrl={settings.facebookUrl}
        instagramUrl={settings.instagramUrl}
        logoUrl={settings.logoUrl}
      />



      <main className="flex-1 bg-[#FAF7F2] py-4 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs text-[#8A8580] mb-6 overflow-x-auto no-scrollbar">
            <Link href="/" className="hover:text-[#1C1917] transition-colors shrink-0">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <Link href="/shop" className="hover:text-[#1C1917] transition-colors shrink-0">
              Shop
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <Link
              href={`/shop?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#1C1917] transition-colors shrink-0"
            >
              {product.category}
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <span className="text-[#1C1917] font-medium truncate shrink-0 max-w-[200px]">
              {product.name}
            </span>
          </nav>

          {/* Interactive Client Component for Gallery, Note Pyramid, and WhatsApp Ordering */}
          <ProductDetailInteractive
            product={product}
            settings={settings}
          />

          {/* Ordering Process */}
          <section className="mt-12 bg-white rounded-2xl border border-[#EFE8E1] p-5 sm:p-6">
            <h3 className="font-serif text-lg sm:text-xl font-medium text-[#1C1917]">How to order</h3>
            <ol className="mt-3 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs sm:text-sm text-[#44403C]">
              <li><strong className="text-[#BA8E42]">1.</strong> Tap Buy Now or WhatsApp Order</li>
              <li><strong className="text-[#BA8E42]">2.</strong> Confirm name, address and quantity on WhatsApp</li>
              <li><strong className="text-[#BA8E42]">3.</strong> We confirm your order and delivery</li>
              <li><strong className="text-[#BA8E42]">4.</strong> Pay cash on delivery</li>
            </ol>
            <p className="text-[11px] text-[#8A8580] mt-3">
              Delivery across Bangladesh. Questions about a scent? Message us on WhatsApp before ordering.
            </p>
          </section>

          {/* Customer Reviews Section */}
          {productReviews.length > 0 && (
            <section className="mt-16 pt-12 border-t border-[#EFE8E1]">
              <div className="text-center sm:text-left mb-8">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C87D87]">
                  Customer Reviews
                </span>
                <h3 className="font-serif text-2xl font-medium text-[#1C1917] mt-1">
                  Customer Experiences
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {productReviews.slice(0, 3).map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white p-5 rounded-2xl border border-[#EFE8E1] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-1 text-[#C87D87] mb-2.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating
                                ? 'fill-[#C87D87] text-[#C87D87]'
                                : 'text-[#E5BCA9]'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs sm:text-sm text-[#1C1917] italic leading-relaxed">
                        “{rev.review}”
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#EFE8E1] flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1C1917]">{rev.name}</span>
                      <span className="text-[11px] text-[#8A8580]">{rev.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Related Fragrances */}
          {relatedProducts.length > 0 && (
            <section className="mt-16 pt-12 border-t border-[#EFE8E1]">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B7556]">
                    Complementary Olfactory Profiles
                  </span>
                  <h3 className="font-serif text-2xl font-medium text-[#1C1917] mt-1">
                    You May Also Like
                  </h3>
                </div>
                <Link
                  href="/shop"
                  className="text-xs font-semibold text-[#C87D87] hover:underline"
                >
                  View All →
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6">
                {relatedProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    whatsappNumber={settings.whatsappNumber}
                    source="related_products"
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}

