import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChiniCheck — Indian Packaged Snacks & Homemade Sugar Decoder",
  description:
    "Decode hidden sugar in 80+ Indian packaged snacks, ice creams, mithai, and café drinks. Visualize teaspoons, build your daily homemade sugar plate, and download viral receipt cards.",
  metadataBase: new URL("https://sugar.veervikram.in"),
  alternates: {
    canonical: "https://sugar.veervikram.in",
  },
  openGraph: {
    title: "ChiniCheck — How Much Sugar Is Really In Your Snack?",
    description:
      "Search 80+ Indian snacks, ice creams, and mithai or build your daily chai/homemade sugar plate. 1 tsp = 4g sugar.",
    url: "https://sugar.veervikram.in",
    siteName: "ChiniCheck",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ChiniCheck — Indian Sugar & Label Visual Decoder",
    description:
      "Watch hidden sugar drop as animated teaspoons and check your WHO daily limit on sugar.veervikram.in",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap"
        />
      </head>
      <body className="bg-[#FAF7F0] text-[#111111] font-sans antialiased selection:bg-[#C8FF00] selection:text-[#111111]">
        {children}
      </body>
    </html>
  );
}
