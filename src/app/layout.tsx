import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const peyda = localFont({
  src: [
    { path: "./fonts/peyda/PeydaWeb-Thin.woff2", weight: "100", style: "normal" },
    { path: "./fonts/peyda/peydaWeb-extralight.woff2", weight: "200", style: "normal" },
    { path: "./fonts/peyda/peydaWeb-light.woff2", weight: "300", style: "normal" },
    { path: "./fonts/peyda/PeydaWeb-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/peyda/PeydaWeb-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/peyda/PeydaWeb-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/peyda/PeydaWeb-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/peyda/PeydaWeb-ExtraBold.woff2", weight: "800", style: "normal" },
    { path: "./fonts/peyda/PeydaWeb-Black.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-peyda",
  display: "swap",
});

const SITE_TITLE = "سفره | برنامه‌ریزی غذا و خرید هفتگی خانواده";
const SITE_DESCRIPTION =
  "برنامه‌ریزی غذای هفتگی و مدیریت فهرست خرید خانوادهٔ ایرانی، متناسب با بودجه و ذائقهٔ شما — ساده، دقیق و بدون نیاز به ثبت‌نام.";

export const viewport: Viewport = {
  themeColor: "#146C70",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://soofreh.vercel.app"
  ),
  title: {
    default: SITE_TITLE,
    template: "%s | سفره",
  },
  description: SITE_DESCRIPTION,
  applicationName: "سفره",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "سفره",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "سفره — برنامه‌ریزی غذا و خرید هفتگی، متناسب با بودجه خانواده",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${peyda.variable} ${peyda.className} h-full`}
    >
      <body
        className={`${peyda.className} min-h-full flex flex-col bg-[#F9F6F0] text-[#1C201E]`}
      >
        {children}
      </body>
    </html>
  );
}
