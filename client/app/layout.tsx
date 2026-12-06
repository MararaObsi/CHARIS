import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";

import { ThemeProvider } from "@/components/theme-provider";
import { PwaRuntime } from "@/components/pwa-runtime";

import "./globals.css";

export const metadata: Metadata = {
  title: "CHARIS | FOCUS JIT",
  description: "Koree CHARIS: a home for FOCUS JIT students at Jimma University Institute of Technology.",
  manifest: "/manifest.json",
  icons: {
    icon: "https://res.cloudinary.com/bzhwdxbr/image/upload/c_fill,w_192,h_192/charis/migrated/100cmx100cm-blue.png",
    apple: "https://res.cloudinary.com/bzhwdxbr/image/upload/c_fill,w_180,h_180/charis/migrated/100cmx100cm-blue.png",
  },
  appleWebApp: {
    capable: true,
    title: "CHARIS",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#101C3A",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" data-scroll-behavior="smooth">
      <body className="min-h-full flex flex-col bg-[#F4F6FA] text-[#101C3A]">
        <ThemeProvider>{children}</ThemeProvider>
        <PwaRuntime />
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
