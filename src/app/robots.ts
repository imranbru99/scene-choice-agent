import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.APP_URL || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/board",
        "/scenes",
        "/picks",
        "/filings",
        "/notices",
        "/export",
        "/guide",
        "/profile",
        "/preferences",
        "/api",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
