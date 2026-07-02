"use client";

import { useEffect, useState } from "react";

export default function PayPalThanks() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    localStorage.setItem(
      "invoicesnap_license",
      JSON.stringify({ provider: "paypal", unlockedAt: Date.now() })
    );
    setDone(true);
  }, []);

  return (
    <div className="container" style={{ maxWidth: 560, paddingTop: 80, textAlign: "center" }}>
      <h1 style={{ fontSize: 34, marginBottom: 12 }}>🎉 Thank you!</h1>
      <p style={{ color: "var(--muted)", marginBottom: 24 }}>
        {done
          ? "Your Pro unlock is active on this device — the watermark is gone."
          : "Activating your unlock…"}
      </p>
      <a className="btn" href="/">
        ← Back to your invoice
      </a>
    </div>
  );
}
