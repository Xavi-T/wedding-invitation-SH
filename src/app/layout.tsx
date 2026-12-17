import type { Metadata, Viewport } from "next";
import { weddingConfig } from "@/config/wedding";
import { getMediaManifest } from "@/lib/media";
import "./globals.css";

export function generateMetadata(): Metadata {
  const media = getMediaManifest();
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    "https://vanson-lanhuong.vercel.app";
  const ogImage = media.ogCover || media.heroCover || media.gallery[0]?.src;

  return {
    metadataBase: new URL(siteUrl),
    title: `Thiệp Cưới Online | ${weddingConfig.couple.displayTitle} — 17.01.2027`,
    description: `Trân trọng kính mời quý vị đến chung vui trong ngày trọng đại của Chú rể ${weddingConfig.couple.groomName} & Cô dâu ${weddingConfig.couple.brideName} (${weddingConfig.couple.officialDateFull}).`,
    openGraph: {
      title: `Thiệp Cưới ${weddingConfig.couple.displayTitle} — 17.01.2027`,
      description:
        "Trân trọng kính mời bạn cùng gia đình đến chung vui và gửi lời chúc phúc tới Văn Sơn & Lan Hương.",
      type: "website",
      locale: "vi_VN",
      ...(ogImage ? { images: [{ url: ogImage, width: 1200, height: 630 }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `Thiệp Cưới ${weddingConfig.couple.displayTitle}`,
      description: "Save The Date — 17.01.2027",
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#FDF2F4",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400&family=Great+Vibes&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-cream text-ink antialiased selection:bg-rose-light selection:text-ink"
      >
        {children}
      </body>
    </html>
  );
}
