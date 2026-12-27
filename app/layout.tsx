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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://varnox-website-omega.vercel.app'),
  title: {
    default: "VARNOX | Discover 4 Scents. Find Your Signature.",
    template: "%s | VARNOX Bangladesh",
  },
  description: "Experience curated extrait de parfums and pure concentrated attars across Bangladesh. High longevity, transparent pricing, and 1-tap WhatsApp direct delivery nationwide.",
  keywords: [
    "Varnox perfume",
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
  authors: [{ name: "VARNOX Haute Parfumerie Dhaka" }],
  creator: "VARNOX Bangladesh",
  publisher: "VARNOX",
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "VARNOX | Discovery Kit Bangladesh",
    description: "Curated boutique perfumes and artisanal attars in Bangladesh. Order directly in 1-tap via WhatsApp.",
    url: 'https://varnox-website-omega.vercel.app',
    type: "website",
    locale: "en_BD",
    siteName: "VARNOX Haute Parfumerie",
    images: [
      {
        url: "/images/varnox-logo.png",
        width: 600,
        height: 600,
        alt: "VARNOX Golden Claw Insignia Emblem",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VARNOX | Discovery Kit Bangladesh",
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
        "@id": "https://varnox-website-omega.vercel.app/#organization",
        "name": "VARNOX",
        "alternateName": "Varnox Perfumes Dhaka",
        "url": "https://varnox-website-omega.vercel.app",
        "logo": {
          "@type": "ImageObject",
          "url": "https://varnox-website-omega.vercel.app/images/varnox-logo.png",
          "caption": "VARNOX Brand Emblem"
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
        "@id": "https://varnox-website-omega.vercel.app/#website",
        "url": "https://varnox-website-omega.vercel.app",
        "name": "VARNOX",
        "description": "Affordable luxury fragrance discovery in Bangladesh.",
        "publisher": {
          "@id": "https://varnox-website-omega.vercel.app/#organization"
        }
      },
      {
        "@type": "Store",
        "@id": "https://varnox-website-omega.vercel.app/#store",
        "name": "VARNOX Haute Parfumerie",
        "url": "https://varnox-website-omega.vercel.app",
        "image": "https://varnox-website-omega.vercel.app/images/varnox-logo.png",
        "telephone": "+8801777808328",
        "priceRange": "৳৳",
        "currenciesAccepted": "BDT",
        "paymentAccepted": "Cash on Delivery, bKash"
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
            freeShippingThreshold={settings?.freeShippingThreshold || 0}
          />
          <MobileBottomNav whatsappNumber={settings?.whatsappNumber || '8801777808328'} />
        </CartProvider>
      </body>
    </html>
  );
}
