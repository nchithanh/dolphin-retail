import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { Providers } from "@/components/providers";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DOLPHIN MART — vận hành bởi Dolphin Software",
    template: "%s · DOLPHIN MART",
  },
  description:
    "DOLPHIN MART · vận hành bởi Dolphin Software. Hàng nội địa, đặt hộ Amazon, báo giá B2B và dịch vụ đối tác.",
  openGraph: {
    title: "DOLPHIN MART — vận hành bởi Dolphin Software",
    description:
      "Cửa hàng tiện ích: hàng nội địa giao nhanh, đặt hộ Amazon, báo giá vật tư nhà máy và tư vấn dịch vụ.",
    locale: "vi_VN",
    type: "website",
    siteName: "DOLPHIN MART",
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
