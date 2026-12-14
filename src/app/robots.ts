import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const isProd = process.env.NEXT_PUBLIC_APP_MODE === "production";
  if (!isProd) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }]
    };
  }
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/home", "/shop", "/academy", "/consultation"],
        disallow: ["/admin", "/wallet", "/orders", "/commissions", "/checkout", "/demo", "/settings", "/api"]
      }
    ]
  };
}
