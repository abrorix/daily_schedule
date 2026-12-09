import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "DAYLINK — Your Day, Connected",
  description: "Rejalaringiz, vazifalaringiz va kundalik hayotingiz — bitta joyda.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "DAYLINK" }
};
export const viewport: Viewport = { themeColor: "#0b0d12", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="uz"><body>{children}</body></html>;
}