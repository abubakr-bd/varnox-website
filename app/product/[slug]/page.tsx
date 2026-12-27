import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Star } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import ProductDetailInteractive from './ProductDetailInteractive';
import {
  getProductBySlug,
  getProducts,
  getReviews,
  getCategories,
  getSettings,
} from '@/lib/data/store';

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
      title: 'Product not found | VARNOX',
    };
  }

  return {
    title: `${product.name} | VARNOX`,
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

  const [allProducts, reviews, categories, settings] = await Promise.all([
    getProducts(false),
    getReviews(false),
    getCategories(false),
    getSettings(),
  ]);
  const navCategories = categories
    .filter((cat) => allProducts.some((p) => p.category.toLowerCase() === cat.name.toLowerCase()))
    .map((c) => ({ name: c.name, slug: c.slug }));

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
        categories={navCategories}
      />



      <main className="flex-1 bg-[#FAF6EF] py-5 sm:py-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-sm text-[#6F675C] mb-6 overflow-x-auto no-scrollbar">
            <Link href="/" className="hover:text-[#171412] transition-colors shrink-0">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <Link href="/shop" className="hover:text-[#171412] transition-colors shrink-0">
              Shop
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <Link
              href={`/shop?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#171412] transition-colors shrink-0"
            >
              {product.category}
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <span className="text-[#171412] font-medium truncate shrink-0 max-w-[200px]">
              {product.name}
            </span>
          </nav>

          {/* Interactive Client Component for Gallery, Note Pyramid, and WhatsApp Ordering */}
          <ProductDetailInteractive
            product={product}
            settings={settings}
          />

          {/* How to order */}
          <section className="mt-14 border-t border-[#E3D7C3] pt-8">
            <h2 className="font-serif text-2xl font-medium text-[#171412]">How to order</h2>
            <ol className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-6 text-[15px] text-[#44403C]">
              <li className="border-t-2 border-[#BA8E42] pt-3">
                <strong className="block text-[#171412]">Step 1 — Message on WhatsApp</strong>
                Tap Order on WhatsApp. The message is already written for you.
              </li>
              <li className="border-t-2 border-[#BA8E42] pt-3">
                <strong className="block text-[#171412]">Step 2 — Confirm your details</strong>
                Send your name, address and phone number. We confirm the order.
              </li>
              <li className="border-t-2 border-[#BA8E42] pt-3">
                <strong className="block text-[#171412]">Step 3 — Pay on delivery</strong>
                Cash on delivery, anywhere in Bangladesh.
              </li>
            </ol>
          </section>

          {/* Customer Reviews Section */}
          {productReviews.length > 0 && (
            <section className="mt-16 pt-12 border-t border-[#E3D7C3]">
              <div className="text-center sm:text-left mb-8">
                <h2 className="font-serif text-2xl font-medium text-[#171412]">What customers say</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {productReviews.slice(0, 3).map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white p-5 rounded-2xl border border-[#E3D7C3] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-1 text-[#BA8E42] mb-2.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating
                                ? 'fill-[#BA8E42] text-[#BA8E42]'
                                : 'text-[#E3D7C3]'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs sm:text-sm text-[#171412] leading-relaxed">
                        “{rev.review}”
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#E3D7C3] flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#171412]">{rev.name}</span>
                      <span className="text-[11px] text-[#6F675C]">{rev.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Related Fragrances */}
          {relatedProducts.length > 0 && (
            <section className="mt-16 pt-12 border-t border-[#E3D7C3]">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="font-serif text-2xl font-medium text-[#171412]">More products</h2>
                </div>
                <Link
                  href="/shop"
                  className="text-sm font-medium underline decoration-[#BA8E42] decoration-2 underline-offset-4"
                >
                  View all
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

      <Footer settings={settings} categories={navCategories} />
    </div>
  );
}

