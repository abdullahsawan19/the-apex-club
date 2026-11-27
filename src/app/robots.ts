import { getAppUrl } from "@/lib/app-url";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getAppUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/account",
          "/api",
          "/payment",
          "/login",
          "/register",
          "/cars/*/book",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
