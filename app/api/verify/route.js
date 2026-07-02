import { NextResponse } from "next/server";
import Stripe from "stripe";
import { signLicense, verifyLicense } from "../../../lib/license";

// GET /api/verify?session_id=cs_...  -> called once after Stripe redirects back.
// Confirms the session was actually paid, then issues a signed license token.
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.json({ error: "Missing session_id" }, { status: 400 });
  }

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !process.env.LICENSE_SECRET) {
    return NextResponse.json({ error: "Server not configured" }, { status: 503 });
  }

  try {
    const stripe = new Stripe(key);
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return NextResponse.json({ error: "Payment not completed" }, { status: 402 });
    }

    return NextResponse.json({
      sessionId,
      token: signLicense(sessionId),
    });
  } catch (err) {
    console.error("Verify error:", err.message);
    return NextResponse.json({ error: "Invalid session" }, { status: 400 });
  }
}

// POST /api/verify  { sessionId, token }  -> called on app load to re-validate
// a stored license without hitting Stripe.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ valid: false }, { status: 400 });
  }

  const valid = verifyLicense(body?.sessionId, body?.token);
  return NextResponse.json({ valid });
}
