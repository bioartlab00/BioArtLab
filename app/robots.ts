import type { MetadataRoute } from "next";

const BASE_URL = "https://bioartlabs.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/features",
          "/explore",
          "/notes",
          "/notes/*",
          "/jobs",
          "/studio/new",
          "/about",
          "/privacy",
          "/terms",
        ],
        disallow: [
          "/dashboard",
          "/dashboard/*",
          "/admin",
          "/admin/*",
          "/api/*",
          "/auth/*",
          "/login",
          "/register",
          "/forgot-password",
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
