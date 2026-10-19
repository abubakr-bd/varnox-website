import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/data/store";
import { CartProvider } from "@/lib/cart/cart-context";
import CartDrawer from "@/components/CartDrawer";
import MobileBottomNav from "@/components/MobileBottomNav";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://vernoxbd.com'),
  title: {
    default: "VERNOX | Affordable Luxury Fragrance Discovery Dhaka, Bangladesh",
    template: "%s | VERNOX Perfumes Bangladesh",
  },
  description: "Experience curated extrait de parfums and pure concentrated attars across Bangladesh. High longevity, transparent pricing, and 1-tap WhatsApp direct delivery nationwide.",
  keywords: [
    "Vernox perfume",
    "perfume price in bangladesh",
    "luxury perfume dhaka",
    "best attar in bangladesh",
    "oud perfume bd",
    "extrait de parfum bangladesh",
    "buy perfume online dhaka",
    "fragrance discovery box bd",
    "long lasting perfume bangladesh",
    "cash on delivery perfume dhaka",
    "authentic french perfumes bangladesh"
  ],
  authors: [{ name: "VERNOX Haute Parfumerie Dhaka" }],
  creator: "VERNOX Bangladesh",
  publisher: "VERNOX",
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "VERNOX | Luxury Fragrance Discovery Dhaka",
    description: "Curated boutique perfumes and artisanal attars in Bangladesh. Order directly in 1-tap via WhatsApp.",
    url: 'https://vernoxbd.com',
    type: "website",
    locale: "en_BD",
    siteName: "VERNOX Haute Parfumerie",
    images: [
      {
        url: "/images/varnox-logo.png",
        width: 600,
        height: 600,
        alt: "VERNOX Golden Claw Insignia Emblem",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VERNOX | Luxury Fragrances Bangladesh",
    description: "Artisanal extrait de parfums & pure attars with nationwide COD delivery across Bangladesh.",
    images: ["/images/varnox-logo.png"],
  },
  icons: {
    icon: "/images/varnox-logo.png",
    shortcut: "/images/varnox-logo.png",
    apple: "/images/varnox-logo.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#1C1917",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let settings;
  try {
    settings = await getSettings();
  } catch {
    // fallback if DB is reading during build
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://vernoxbd.com/#organization",
        "name": "VERNOX",
        "alternateName": "Vernox Perfumes Dhaka",
        "url": "https://vernoxbd.com",
        "logo": {
          "@type": "ImageObject",
          "url": "https://vernoxbd.com/images/varnox-logo.png",
          "caption": "VERNOX Brand Emblem"
        },
        "sameAs": [
          "https://www.facebook.com/Varnoxbd/",
          "https://instagram.com/varnoxbd"
        ],
        "contactPoint": {
          "@type": "ContactPoint",
          "telephone": "+8801777808328",
          "contactType": "customer service",
          "areaServed": "BD",
          "availableLanguage": ["Bengali", "English"]
        }
      },
      {
        "@type": "WebSite",
        "@id": "https://vernoxbd.com/#website",
        "url": "https://vernoxbd.com",
        "name": "VERNOX",
        "description": "Affordable luxury fragrance discovery in Bangladesh.",
        "publisher": {
          "@id": "https://vernoxbd.com/#organization"
        }
      },
      {
        "@type": "Store",
        "@id": "https://vernoxbd.com/#store",
        "name": "VERNOX Haute Parfumerie",
        "url": "https://vernoxbd.com",
        "image": "https://vernoxbd.com/images/varnox-logo.png",
        "telephone": "+8801777808328",
        "priceRange": "৳৳",
        "currenciesAccepted": "BDT",
        "paymentAccepted": "Cash on Delivery, bKash",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Banani & Dhanmondi",
          "addressLocality": "Dhaka",
          "addressRegion": "Dhaka",
          "postalCode": "1213",
          "addressCountry": "BD"
        }
      }
    ]
  };

  return (
    <html lang="en" className={`${playfair.variable} ${plusJakarta.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-[#FAF7F2] text-[#1C1917] font-sans antialiased selection:bg-[#BA8E42]/20 selection:text-[#BA8E42] pb-16 lg:pb-0">
        <CartProvider>
          {children}
          <CartDrawer
            whatsappNumber={settings?.whatsappNumber || '8801777808328'}
            freeShippingThreshold={settings?.freeShippingThreshold || 2500}
          />
          <MobileBottomNav whatsappNumber={settings?.whatsappNumber || '8801777808328'} />
        </CartProvider>
      </body>
    </html>
  );
}
