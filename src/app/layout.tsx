import type { Metadata } from "next";
import Script from "next/script";
import { publicBrand } from "@/lib/settings";
import "./globals.css";

export const dynamic = "force-dynamic";

const fallbackDescription =
  "Scene Choice is a two-column workplace desk. The slate column holds an aim sentence. The clay column holds line A and line B. A learner picks one. AIM_FILE writes whether that line matches the aim.";

export async function generateMetadata(): Promise<Metadata> {
  let company = "Scene Choice";
  try {
    company = (await publicBrand()).companyName;
  } catch {
    company = "Scene Choice";
  }
  return {
    metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
    title: { default: `${company} · Aim on the slate, two lines on the clay`, template: `%s · ${company}` },
    description: fallbackDescription,
    applicationName: company,
    openGraph: {
      type: "website",
      siteName: company,
      title: `${company} · Aim on the slate, two lines on the clay`,
      description: fallbackDescription,
    },
    twitter: { card: "summary", title: `${company} · Aim on the slate, two lines on the clay`, description: fallbackDescription },
    robots: { index: true, follow: true },
  };
}

const themeBoot = `(function(){try{var k="scenechoice-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
