#!/usr/bin/env bash
# InvoiceSnap — one-shot local setup, GitHub push, and Vercel deploy.
# Run from the invoicesnap folder in Git Bash:  bash setup-and-publish.sh
set -euo pipefail

REPO_NAME="invoicesnap"

echo "==> 1/5 Installing dependencies"
npm install

echo "==> 2/5 Verifying production build"
npm run build

echo "==> 3/5 Initializing git repository"
if [ ! -d .git ]; then
  git init -b main
fi
git add -A
git commit -m "InvoiceSnap v1.0 — invoice generator with Stripe unlock" || echo "(nothing new to commit)"

echo "==> 4/5 Creating GitHub repository and pushing"
if ! command -v gh >/dev/null 2>&1; then
  echo ""
  echo "GitHub CLI (gh) is not installed."
  echo "Install it from https://cli.github.com (or: winget install GitHub.cli),"
  echo "then run:  gh auth login  and re-run this script."
  echo "Skipping GitHub push for now — continuing to deploy."
else
  if ! gh auth status >/dev/null 2>&1; then
    echo "You need to log in to GitHub first:"
    gh auth login
  fi
  if git remote get-url origin >/dev/null 2>&1; then
    git push -u origin main
  else
    gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
  fi
fi

echo "==> 5/5 Deploying to Vercel (production)"
if ! command -v vercel >/dev/null 2>&1; then
  echo "Installing Vercel CLI globally…"
  npm i -g vercel
fi
vercel --prod

echo ""
echo "======================================================"
echo " DEPLOYED. Final steps to switch on revenue:"
echo " 1. Vercel dashboard -> Project -> Settings -> Environment Variables:"
echo "      STRIPE_SECRET_KEY   (from dashboard.stripe.com/apikeys)"
echo "      LICENSE_SECRET      (long random string)"
echo "      NEXT_PUBLIC_SITE_URL (your live https URL)"
echo " 2. Redeploy:  vercel --prod"
echo " 3. Test a purchase with Stripe test card 4242 4242 4242 4242"
echo "======================================================"
