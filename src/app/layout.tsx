import type { Metadata, Viewport } from "next";
import "./globals.css";
import { APP_NAME, SITE_URL, TAGLINE } from "@/lib/brand";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${APP_NAME}: cut your LLM API bill`, template: `%s | ${APP_NAME}` },
  description: TAGLINE,
  openGraph: { title: APP_NAME, description: TAGLINE, type: "website" },
  twitter: { card: "summary_large_image", title: APP_NAME, description: TAGLINE },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><main className="wrap">{children}</main></body>
    </html>
  );
}
