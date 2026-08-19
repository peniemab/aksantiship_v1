import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { MobileBottomNav, MobileBottomNavSpacer } from "@/components/MobileBottomNav";
import { THEME_BOOTSTRAP_SCRIPT } from "@/lib/theme-script";
import { appBaseUrl } from "@/lib/env";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Aksantiship : portail de bourses d'études",
  description:
    "Aksantiship t'accompagne pas à pas dans la recherche d'une opportunité pour financer tes études à l'international.",
  metadataBase: new URL(appBaseUrl()),
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    type: "website",
    title: "Aksantiship : portail de bourses d'études",
    description:
      "Aksantiship t'accompagne pas à pas dans la recherche d'une opportunité pour financer tes études à l'international.",
    images: [
      {
        url: "/logo.png",
        width: 1800,
        height: 600,
        alt: "Aksantiship",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aksantiship : portail de bourses d'études",
    description:
      "Aksantiship t'accompagne pas à pas dans la recherche d'une opportunité pour financer tes études à l'international.",
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${plusJakarta.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col overflow-x-hidden bg-background font-sans text-foreground">
        <AuthProvider>
          <ThemeProvider>
            <FavoritesProvider>
              {children}
              <MobileBottomNavSpacer />
              <MobileBottomNav />
            </FavoritesProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
