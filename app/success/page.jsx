"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [status, setStatus] = useState("verifying"); // verifying | ok | error
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      setMessage("Missing checkout session. If you paid, contact support with your receipt.");
      return;
    }
    fetch(`/api/verify?session_id=${encodeURIComponent(sessionId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.token) {
          localStorage.setItem(
            "invoicesnap_license",
            JSON.stringify({ sessionId: data.sessionId, token: data.token })
          );
          setStatus("ok");
        } else {
          setStatus("error");
          setMessage(data.error || "Could not verify your payment.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Network error while verifying. Refresh this page to retry.");
      });
  }, [sessionId]);

  return (
    <div className="container" style={{ maxWidth: 560, paddingTop: 80, textAlign: "center" }}>
      {status === "verifying" ? (
        <>
          <h1 style={{ fontSize: 28, marginBottom: 12 }}>Verifying your payment…</h1>
          <p style={{ color: "var(--muted)" }}>This takes a second.</p>
        </>
      ) : null}

      {status === "ok" ? (
        <>
          <h1 style={{ fontSize: 34, marginBottom: 12 }}>🎉 You're Pro!</h1>
          <p style={{ color: "var(--muted)", marginBottom: 24 }}>
            The watermark is gone on this device. Thank you for supporting InvoiceSnap.
          </p>
          <a className="btn" href="/">
            ← Back to your invoice
          </a>
        </>
      ) : null}

      {status === "error" ? (
        <>
          <h1 style={{ fontSize: 28, marginBottom: 12 }}>Verification problem</h1>
          <p style={{ color: "var(--muted)", marginBottom: 24 }}>{message}</p>
          <a className="btn" href="/">
            ← Back to InvoiceSnap
          </a>
        </>
      ) : null}
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={null}>
      <SuccessInner />
    </Suspense>
  );
}
