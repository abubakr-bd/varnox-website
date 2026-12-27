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
  description: "VARNOX Discovery Kit: four 3.5ml roll-on perfumes for ৳399. Order on WhatsApp, cash on delivery across Bangladesh.",
  keywords: [
    "Varnox perfume",
    "perfume price in Bangladesh",
    "perfume discovery kit Bangladesh",
    "roll-on perfume Bangladesh",
    "cash on delivery perfume Dhaka"
  ],
  authors: [{ name: "VARNOX" }],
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
    description: "Four roll-on scents in one kit for ৳399. Order on WhatsApp, cash on delivery.",
    url: 'https://varnox-website-omega.vercel.app',
    type: "website",
    locale: "en_BD",
    siteName: "VARNOX",
    images: [
      {
        url: "/images/varnox-logo.png",
        width: 600,
        height: 600,
        alt: "VARNOX logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VARNOX | Discovery Kit Bangladesh",
    description: "Four roll-on scents in one kit for ৳399. Order on WhatsApp, cash on delivery across Bangladesh.",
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
        "alternateName": "VARNOX Bangladesh",
        "url": "https://varnox-website-omega.vercel.app",
        "logo": {
          "@type": "ImageObject",
          "url": "https://varnox-website-omega.vercel.app/images/varnox-logo.png",
          "caption": "VARNOX logo"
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
        "description": "Perfume discovery kits in Bangladesh. Order on WhatsApp, cash on delivery.",
        "publisher": {
          "@id": "https://varnox-website-omega.vercel.app/#organization"
        }
      },
      {
        "@type": "Store",
        "@id": "https://varnox-website-omega.vercel.app/#store",
        "name": "VARNOX",
        "url": "https://varnox-website-omega.vercel.app",
        "image": "https://varnox-website-omega.vercel.app/images/varnox-logo.png",
        "telephone": "+8801777808328",
        "priceRange": "৳399",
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
      <body className="min-h-screen bg-[#FAF6EF] text-[#171412] font-sans antialiased pb-14 lg:pb-0">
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
