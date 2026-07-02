# InvoiceSnap

Free, no-signup invoice generator with a one-time paid "remove watermark" unlock.

**Stack:** Next.js 15 (App Router) · Stripe Checkout · optional Google AdSense · Vercel

## How the money flows

1. Visitor builds an invoice free (watermarked PDF via browser print-to-PDF).
2. They click **Unlock Pro** → Stripe Checkout → pays a one-time fee (default $9).
3. `/api/verify` confirms the payment with Stripe and issues an HMAC-signed license
   token stored in the buyer's browser. The watermark disappears.
4. The money is in **your Stripe balance** immediately; Stripe pays out to your bank
   on its normal schedule (first payout ~7 days, then rolling).

## Run locally

```bash
npm install
cp .env.example .env.local   # then edit .env.local
npm run dev                  # http://localhost:3000
```

The app works without any keys — payments and ads just stay disabled until you add them.

## Required setup to actually earn

### 1. Stripe (payments) — ~15 minutes

1. Create an account at https://dashboard.stripe.com/register and activate it
   (business details + bank account for payouts).
2. Copy your **secret key** from https://dashboard.stripe.com/apikeys
   into `STRIPE_SECRET_KEY` (use the test key `sk_test_...` first to try it,
   then switch to `sk_live_...`).
3. Set `LICENSE_SECRET` to a long random string:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. Optionally change `UNLOCK_PRICE_CENTS` / `UNLOCK_CURRENCY`.

Test cards: `4242 4242 4242 4242`, any future expiry, any CVC.

### 2. Google AdSense (ads) — optional, takes days–weeks

AdSense requires your site to be **live with real content** before approval.
Deploy first, apply at https://adsense.google.com, and once approved put your
`ca-pub-...` id in `NEXT_PUBLIC_ADSENSE_CLIENT` and an ad unit id in
`NEXT_PUBLIC_ADSENSE_SLOT`. Ads render automatically after that. Until then the
ad slots are simply invisible.

### 3. Deploy to Vercel (free)

Either run `./setup-and-publish.sh` (see below), or manually:

```bash
npm i -g vercel
vercel login
vercel --prod
```

Then in the Vercel dashboard → Project → Settings → Environment Variables, add:
`STRIPE_SECRET_KEY`, `LICENSE_SECRET`, `NEXT_PUBLIC_SITE_URL` (your live URL,
e.g. `https://invoicesnap.vercel.app`), and redeploy.

## One-shot publish script

`setup-and-publish.sh` (run in **Git Bash** on Windows):

- initializes git and commits everything
- creates a GitHub repo and pushes (installs/uses GitHub CLI)
- deploys to Vercel production

```bash
cd invoicesnap
bash setup-and-publish.sh
```

## Getting your first buyers (the honest part)

The app can take money on day one, but buyers need to find it:

- Post it on r/freelance, r/smallbusiness, Indie Hackers, and Product Hunt.
- The landing page already has SEO copy targeting "free invoice generator no signup".
- Answer "how do I invoice a client" questions on Reddit/Quora with a link.
- Add a custom domain (~$10/yr) — it dramatically improves trust and SEO.
