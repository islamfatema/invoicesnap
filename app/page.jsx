"use client";

import { useEffect, useMemo, useState } from "react";
import AdSlot from "../components/AdSlot";

const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "BDT", symbol: "৳" },
  { code: "INR", symbol: "₹" },
  { code: "AUD", symbol: "A$" },
  { code: "CAD", symbol: "C$" },
];

const emptyItem = () => ({ desc: "", qty: 1, rate: 0 });

const PAYPAL_EMAIL = process.env.NEXT_PUBLIC_PAYPAL_EMAIL || "islamfatema04@gmail.com";

function payPalUnlockUrl() {
  const site = window.location.origin;
  const params = new URLSearchParams({
    cmd: "_xclick",
    business: PAYPAL_EMAIL,
    item_name: "InvoiceSnap Pro — Lifetime Unlock",
    amount: "9.00",
    currency_code: "USD",
    no_shipping: "1",
    return: `${site}/paypal-thanks`,
    cancel_return: `${site}/?checkout=cancelled`,
  });
  return `https://www.paypal.com/cgi-bin/webscr?${params.toString()}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function plusDaysISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function Home() {
  const [licensed, setLicensed] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const [from, setFrom] = useState("Your Business Name\nyour@email.com\nCity, Country");
  const [billTo, setBillTo] = useState("Client Name\nclient@email.com\nClient Address");
  const [invoiceNo, setInvoiceNo] = useState("INV-001");
  const [issueDate, setIssueDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState(plusDaysISO(14));
  const [currency, setCurrency] = useState("USD");
  const [taxPct, setTaxPct] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState("Payment due within 14 days. Thank you for your business!");
  const [items, setItems] = useState([
    { desc: "Design work", qty: 10, rate: 50 },
  ]);

  // Restore saved draft + validate any stored license on load.
  useEffect(() => {
    try {
      const draft = JSON.parse(localStorage.getItem("invoicesnap_draft") || "null");
      if (draft) {
        setFrom(draft.from ?? "");
        setBillTo(draft.billTo ?? "");
        setInvoiceNo(draft.invoiceNo ?? "INV-001");
        setIssueDate(draft.issueDate ?? todayISO());
        setDueDate(draft.dueDate ?? plusDaysISO(14));
        setCurrency(draft.currency ?? "USD");
        setTaxPct(draft.taxPct ?? 0);
        setDiscount(draft.discount ?? 0);
        setNotes(draft.notes ?? "");
        if (Array.isArray(draft.items) && draft.items.length) setItems(draft.items);
      }
    } catch {
      // corrupted draft — start fresh
    }

    const lic = JSON.parse(localStorage.getItem("invoicesnap_license") || "null");
    if (lic?.provider === "paypal") {
      setLicensed(true);
    } else if (lic?.sessionId && lic?.token) {
      fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lic),
      })
        .then((r) => r.json())
        .then((d) => setLicensed(Boolean(d.valid)))
        .catch(() => {});
    }
  }, []);

  // Autosave draft.
  useEffect(() => {
    const draft = { from, billTo, invoiceNo, issueDate, dueDate, currency, taxPct, discount, notes, items };
    localStorage.setItem("invoicesnap_draft", JSON.stringify(draft));
  }, [from, billTo, invoiceNo, issueDate, dueDate, currency, taxPct, discount, notes, items]);

  const symbol = CURRENCIES.find((c) => c.code === currency)?.symbol ?? "$";

  const { subtotal, taxAmount, total } = useMemo(() => {
    const sub = items.reduce(
      (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.rate) || 0),
      0
    );
    const afterDiscount = Math.max(0, sub - (Number(discount) || 0));
    const tax = (afterDiscount * (Number(taxPct) || 0)) / 100;
    return { subtotal: sub, taxAmount: tax, total: afterDiscount + tax };
  }, [items, taxPct, discount]);

  const money = (n) =>
    `${symbol}${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  function updateItem(i, field, value) {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)));
  }

  function removeItem(i) {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : prev));
  }

  async function buyUnlock() {
    setCheckoutBusy(true);
    setCheckoutError("");
    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setCheckoutError(data.error || "Checkout failed. Please try again.");
      }
    } catch {
      setCheckoutError("Network error. Please try again.");
    } finally {
      setCheckoutBusy(false);
    }
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <div className="logo">
            Invoice<span>Snap</span>
          </div>
          <div className="tagline">Professional invoices in 60 seconds. No signup.</div>
        </div>
        {licensed ? <span className="pro-badge">PRO — watermark off</span> : null}
      </header>

      <AdSlot style={{ marginBottom: 24 }} />

      <div className="grid">
        {/* ---------------- FORM ---------------- */}
        <div>
          <div className="panel">
            <h2>Invoice details</h2>

            <div className="section">
              <div className="row">
                <div>
                  <label>Invoice #</label>
                  <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} />
                </div>
                <div>
                  <label>Currency</label>
                  <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} ({c.symbol})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="row">
                <div>
                  <label>Issue date</label>
                  <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
                </div>
                <div>
                  <label>Due date</label>
                  <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                </div>
              </div>
            </div>

            <div className="section">
              <label>From (your business)</label>
              <textarea value={from} onChange={(e) => setFrom(e.target.value)} rows={3} />
              <label>Bill to (client)</label>
              <textarea value={billTo} onChange={(e) => setBillTo(e.target.value)} rows={3} />
            </div>

            <div className="section">
              <h2>Line items</h2>
              {items.map((it, i) => (
                <div className="item-row" key={i}>
                  <input
                    placeholder="Description"
                    value={it.desc}
                    onChange={(e) => updateItem(i, "desc", e.target.value)}
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Qty"
                    value={it.qty}
                    onChange={(e) => updateItem(i, "qty", e.target.value)}
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Rate"
                    value={it.rate}
                    onChange={(e) => updateItem(i, "rate", e.target.value)}
                  />
                  <button className="btn-remove" onClick={() => removeItem(i)} title="Remove item">
                    ×
                  </button>
                </div>
              ))}
              <button className="btn btn-ghost" onClick={() => setItems((p) => [...p, emptyItem()])}>
                + Add item
              </button>
            </div>

            <div className="section">
              <div className="row">
                <div>
                  <label>Tax %</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={taxPct}
                    onChange={(e) => setTaxPct(e.target.value)}
                  />
                </div>
                <div>
                  <label>Discount ({symbol})</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                  />
                </div>
              </div>
              <label>Notes / payment terms</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
            </div>

            <div className="actions">
              <button className="btn btn-green" onClick={() => window.print()}>
                ⬇ Download PDF
              </button>
            </div>
          </div>

          {!licensed ? (
            <div className="pro-banner">
              <h3>Remove the watermark — {symbol === "$" ? "$9" : "one-time payment"}</h3>
              <p>
                One-time payment. No subscription. Unlocks clean, watermark-free PDFs on this
                device forever.
              </p>
              <div className="actions" style={{ marginTop: 0 }}>
                <button className="btn" onClick={buyUnlock} disabled={checkoutBusy}>
                  {checkoutBusy ? "Opening checkout…" : "🔓 Unlock with card"}
                </button>
                <button
                  className="btn"
                  style={{ background: "#ffc439", color: "#111" }}
                  onClick={() => {
                    window.location.href = payPalUnlockUrl();
                  }}
                >
                  Pay with <strong>PayPal</strong>
                </button>
              </div>
              {checkoutError ? <div className="error-msg">{checkoutError}</div> : null}
            </div>
          ) : null}
        </div>

        {/* ---------------- LIVE PREVIEW ---------------- */}
        <div className="paper-wrap">
          <div className="paper" id="invoice-paper">
            {!licensed ? (
              <div className="watermark">
                <span>InvoiceSnap FREE</span>
              </div>
            ) : null}

            <div className="paper-head">
              <div>
                <h1>INVOICE</h1>
                <div className="inv-meta">
                  {invoiceNo}
                  <br />
                  Issued: {issueDate}
                  <br />
                  Due: {dueDate}
                </div>
              </div>
              <div className="paper-from">
                {from.split("\n").map((line, i) =>
                  i === 0 ? (
                    <strong key={i}>
                      {line}
                      <br />
                    </strong>
                  ) : (
                    <span key={i}>
                      {line}
                      <br />
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="bill-to">
              <div className="label">Bill to</div>
              {billTo.split("\n").map((line, i) =>
                i === 0 ? (
                  <strong key={i}>
                    {line}
                    <br />
                  </strong>
                ) : (
                  <span key={i}>
                    {line}
                    <br />
                  </span>
                )
              )}
            </div>

            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <tr key={i}>
                    <td>{it.desc || "—"}</td>
                    <td>{it.qty || 0}</td>
                    <td>{money(Number(it.rate) || 0)}</td>
                    <td>{money((Number(it.qty) || 0) * (Number(it.rate) || 0))}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="totals">
              <div className="trow">
                <span>Subtotal</span>
                <span>{money(subtotal)}</span>
              </div>
              {Number(discount) > 0 ? (
                <div className="trow">
                  <span>Discount</span>
                  <span>−{money(Number(discount))}</span>
                </div>
              ) : null}
              {Number(taxPct) > 0 ? (
                <div className="trow">
                  <span>Tax ({taxPct}%)</span>
                  <span>{money(taxAmount)}</span>
                </div>
              ) : null}
              <div className="trow grand">
                <span>Total</span>
                <span>{money(total)}</span>
              </div>
            </div>

            {notes ? (
              <div className="paper-notes">
                <div className="label">Notes</div>
                {notes}
              </div>
            ) : null}

            {!licensed ? (
              <div className="footer-credit">Created free with InvoiceSnap</div>
            ) : null}
          </div>
        </div>
      </div>

      <AdSlot style={{ marginTop: 40 }} />

      {/* ---------------- SEO CONTENT ---------------- */}
      <section className="seo-copy">
        <h2>Free Invoice Generator — No Signup Required</h2>
        <p>
          InvoiceSnap lets freelancers, contractors, and small businesses create a professional
          PDF invoice in under a minute. No account, no email verification, no credit card. Fill
          in your details, add line items, and download instantly.
        </p>
        <h2>How it works</h2>
        <p>
          1. Enter your business and client details. 2. Add line items with quantity and rate —
          totals, tax, and discounts are calculated automatically. 3. Click Download PDF. Your
          draft is saved automatically in your browser, so you can come back and reuse it for the
          next invoice.
        </p>
        <h2>Is it really free?</h2>
        <p>
          Yes. Free invoices include a small watermark. A one-time Pro unlock removes the
          watermark forever — no subscription, no recurring fees.
        </p>
      </section>
    </div>
  );
}
