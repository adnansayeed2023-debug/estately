import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/agent", "/admin", "/login", "/register", "/forgot-password", "/favorites"] }], sitemap: "https://estately.example.com/sitemap.xml" };
}
