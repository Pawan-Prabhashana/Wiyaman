import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sinhala = localFont({
  src: [
    { path: "./fonts/NotoSansSinhala-Latin-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/NotoSansSinhala-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/NotoSansSinhala-Latin-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/NotoSansSinhala-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sinhala",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wiyaman",
  description: "නිවසේ ව්‍යාපාරය සඳහා AI marketing සහායක",
  icons: { icon: "/icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="si">
      <body className={`${sinhala.variable} font-sinhala bg-cream text-brown antialiased`}>
        <div className="mx-auto min-h-screen w-full max-w-md px-5 pb-10">{children}</div>
      </body>
    </html>
  );
}
