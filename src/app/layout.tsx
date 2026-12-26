import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { Providers } from "@/components/providers";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DOLPHIN RETAIL — SHOP SMART. SOURCE BETTER.",
    template: "%s · DOLPHIN RETAIL",
  },
  description:
    "DOLPHIN RETAIL · SHOP SMART. SOURCE BETTER. Mua hàng nội địa giao nhanh, đặt hộ quốc tế và báo giá B2B thuộc hệ sinh thái Dolphin.",
  openGraph: {
    title: "DOLPHIN RETAIL — SHOP SMART. SOURCE BETTER.",
    description:
      "Mua hàng nội địa giao 1–3 ngày, đặt hộ quốc tế 2–4 tuần và báo giá B2B một đầu mối.",
    locale: "vi_VN",
    type: "website",
    siteName: "DOLPHIN RETAIL",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${beVietnam.variable} h-full antialiased`}>
      <body className="flex min-h-full min-w-0 flex-col bg-background font-sans text-foreground">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
