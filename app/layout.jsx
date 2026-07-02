import "./globals.css";
import Script from "next/script";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://invoicesnap-eta.vercel.app";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "InvoiceSnap",
      url: SITE_URL,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description:
        "Free invoice generator with no signup. Create a professional PDF invoice in 60 seconds.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Is InvoiceSnap really free?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Free invoices include a small watermark. A one-time Pro unlock removes the watermark forever — no subscription, no recurring fees.",
          },
        },
        {
          "@type": "Question",
          name: "Do I need to create an account to make an invoice?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. InvoiceSnap requires no signup, no email, and no credit card. Open the site, fill in your details, and download your PDF invoice instantly.",
          },
        },
        {
          "@type": "Question",
          name: "How do I download my invoice as a PDF?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Click the Download PDF button and choose 'Save as PDF' in your browser's print dialog. Your draft is saved automatically in your browser for next time.",
          },
        },
      ],
    },
  ],
};

export const viewport = {
  themeColor: "#0f1117",
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/apple-touch-icon.png",
  },
  title: "InvoiceSnap — Free Invoice Generator (No Signup, Instant PDF)",
  description:
    "Create a professional invoice in 60 seconds. No signup, no email required. Add your items, download as PDF, get paid faster. Free invoice maker for freelancers and small businesses.",
  keywords: [
    "free invoice generator",
    "invoice maker",
    "invoice template",
    "pdf invoice",
    "freelancer invoice",
    "no signup invoice",
  ],
  openGraph: {
    title: "InvoiceSnap — Free Invoice Generator",
    description: "Professional invoices in 60 seconds. No signup. Instant PDF.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {adsenseClient ? (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        ) : null}
        {children}
      </body>
    </html>
  );
}
