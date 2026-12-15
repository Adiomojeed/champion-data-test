import type { Metadata } from "next";
import { Archivo, Roboto } from "next/font/google";
import "./globals.css";
import { AppFooter } from "@/components/AppFooter";
import { BackToTop } from "@/components/BackToTop";
import { AppHeader } from "@/components/AppHeader";
import { cn } from "@/lib/utils";
import { Providers } from "./providers";

// Archivo at an expanded width stands in for Champion Data's licensed heading font (O6).
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
});

export const metadata: Metadata = {
  title: "AFL Fixture 2019",
  description: "The 2019 AFL fixture with round, team and venue filters.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn(archivo.variable, roboto.variable)}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <AppHeader />
        <div className="flex-1">
          <Providers>{children}</Providers>
        </div>
        <AppFooter />
        <BackToTop />
      </body>
    </html>
  );
}
