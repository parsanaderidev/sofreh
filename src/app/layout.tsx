import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "سفره | برنامه‌ریزی غذا و خرید هفتگی خانواده",
  description:
    "برنامه‌ریزی غذای هفتگی و مدیریت لیست خرید خانواده ایرانی، متناسب با بودجه شما — ساده، سریع و بدون نیاز به ثبت‌نام.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={`${peyda.variable} ${peyda.className} h-full`}>
      <body
        className={`${peyda.className} min-h-full flex flex-col bg-[#fbf8f3] text-[#1d1b19]`}
      >
        {children}
      </body>
    </html>
  );
}
