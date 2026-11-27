# Costa Kudus Tech QuickPay

Standalone Ghana MoMo collection dashboard built for Cloudflare Workers + D1.

## Included
- Staff password-protected dashboard
- MTN MoMo, Telecel Cash, AirtelTigo Money
- GHS amounts and Ghana phone validation
- Paystack Charge API integration
- D1 transaction history and daily/overall successful collection totals
- Paystack webhook signature validation before marking a payment successful
- Printable transaction receipts

## Free-tier deployment outline
1. Create a Cloudflare account and a Worker named `costa-kudus-tech-quickpay`.
2. Create a D1 database named `costa-kudus-quickpay`; run `schema.sql` in its console.
3. Add the D1 binding named `DB` to the Worker and paste in the database ID in `wrangler.toml` if using Wrangler.
4. Deploy `worker.js` as the Worker entry point.
5. Add Worker secrets: `ADMIN_PASSWORD`, `PAYSTACK_SECRET_KEY`, and optionally `PAYSTACK_WEBHOOK_SECRET`. Never put secret keys in browser code or GitHub.
6. Optional variable: `PAYSTACK_CUSTOMER_EMAIL` (defaults to costakudustech@gmail.com).
7. Set the Paystack webhook URL to `https://YOUR-WORKER.workers.dev/api/webhook`.

## Important
- Test with a Paystack test key before changing to live.
- For Ghana Mobile Money the provider codes are `mtn`, `vod`, and `atl`; amounts are sent in pesewas.
- The initial charge response is not proof of payment. The app marks a transaction successful only after a valid Paystack `charge.success` webhook.
- If webhook signing is configured separately in your Paystack dashboard, set that value as `PAYSTACK_WEBHOOK_SECRET`.
- Never ask customers for their MoMo PIN or OTP.
- This starter does not include staff accounts/roles or automated pending-payment reconciliation; the admin password is shared among authorised staff.
