import "./globals.css";
import Script from "next/script";

export const metadata = {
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
