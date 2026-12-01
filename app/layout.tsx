  import type { Metadata } from "next";
  import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
  import "./globals.css";

  const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", weight: ["500", "700"] });
  const body = Inter({ subsets: ["latin"], variable: "--font-body", weight: ["400", "500", "600"] });
  const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["400", "500"] });

  const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const TITLE = "Tharidu Herath - Full Stack & Data Engineer";
  const DESC = "Portfolio of Tharidu, a full stack developer and BIT undergraduate building end-to-end web products and data pipelines.";
  
  export const metadata: Metadata = {
    metadataBase: new URL(SITE),
    title: { default: TITLE, template: "%s | Tharidu" },
    description: DESC,
    keywords: ["Full Stack Developer", "Data Engineer", "Next.js", "React", "Airflow", "Sri Lanka"],
    openGraph: { title: TITLE, description: DESC, url: "/", siteName: "Tharidu.dev", type: "website" },
    twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/opengraph-image"] },
     icons: { icon: "/icon.svg" },
  };

  export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
      <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable} ${mono.variable}`}>
        <head>
          <script
            dangerouslySetInnerHTML={{
              __html: `try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`,
            }}
          />
        </head>
        <body className="font-body antialiased">{children}</body>
      </html>
    );
  }