import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Personal and moderation surfaces are never indexed.
        disallow: ["/hearth/", "/account", "/community/mod", "/auth/"],
      },
    ],
    sitemap: "https://matriarchy-hearth.vercel.app/sitemap.xml",
  };
}
