import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nexora AI",
  description: "منصة الذكاء الاصطناعي الشاملة - شات ذكي، صوت، وتعديل الصور",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Nexora AI",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#07090f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="ar">
        <body className="bg-[#07090f] text-slate-100 antialiased">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}