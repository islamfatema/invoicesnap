const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://invoicesnap-eta.vercel.app";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/success", "/paypal-thanks"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
