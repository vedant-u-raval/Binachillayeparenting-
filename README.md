# Bina Chillaye Parenting

Website for [@binachillayeparenting](https://instagram.com/binachillayeparenting). Next.js (App Router) + TypeScript + Tailwind. No database, no login. Product facts live in one file, and payments run through Razorpay Checkout on the site itself.

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local   # on Windows: copy .env.example .env.local
npm run dev
```

Open http://localhost:3000. To check a production build: `npm run build` then `npm run start`.

## Environment variables

Set these in `.env.local` for local work, and in Vercel (Project → Settings → Environment Variables) for the live site.

| Variable | Secret? | What it does |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | Your live URL, no trailing slash. Used for canonical links, the sitemap, share images and emailed download links. |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | No | Shown across the site and used for every mailto link. |
| `NEXT_PUBLIC_META_PIXEL_ID` | No | Numbers only. Leave empty and no pixel or notice is loaded. |
| `META_CAPI_ACCESS_TOKEN` | No | Server only, never `NEXT_PUBLIC_`. Meta Conversions API token (see the Meta section). Empty means no server-side events. |
| `META_CAPI_TEST_EVENT_CODE` | No | Only while testing: the code from Events Manager > Test events. Remove it afterwards. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | Country code + number, e.g. `919876543210`. Leave empty to hide WhatsApp. |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | No | Razorpay Key ID (`rzp_test_...` or `rzp_live_...`). Safe in the browser. |
| `RAZORPAY_KEY_SECRET` | **Yes** | Razorpay Key Secret. Server only. |
| `RAZORPAY_WEBHOOK_SECRET` | **Yes** | The secret you choose when creating the webhook. |
| `DOWNLOAD_TOKEN_SECRET` | **Yes** | Signs download links. At least 32 random characters. |
| `RESEND_API_KEY` | **Yes** | Optional. Sends the download link by email. |
| `EMAIL_FROM` | No | Optional. Sender, e.g. `Bina Chillaye Parenting <hello@yourdomain.com>`. |

Generate a `DOWNLOAD_TOKEN_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`.env.local` is git-ignored. Never commit a secret, and never give a secret a `NEXT_PUBLIC_` prefix, because that would ship it to every visitor's browser.

## Edit products

Everything about a product lives in `src/data/products.ts`: name, tagline, price, what's included, downloads and FAQs. Change a price once and it updates on every page, in the checkout dialog and in the amount Razorpay charges. The server reads prices from this file, never from the browser.

- `price`: rupees as a number. `null` for coming-soon products.
- `status`: `"live"` can be bought. `"coming-soon"` shows a Notify me form.
- `bundle`: the id of a bundle offered next to this product in its checkout, as a two-way choice ("Sirf guide ₹99" or "Guide + Printable Pack ₹149"). The single product is selected by default; the bundle is never pre-selected. Bundles live in the `bundles` list in `products.ts` (own SKU, own price, `bundleOf` lists what is inside). The "bachat" badge is worked out from the prices, so it is always true. Bundles have no page and don't appear in lists or the sitemap.
- `downloads`: each file has a stable `id` (used in links, never change it after launch) and a `file` name inside `private-files/`.

Other page copy is in `src/data/content.ts`.

## How a purchase works

1. A buy button opens the checkout dialog (email and 10-digit mobile are required; the buyer chooses between the single guide and the bundle, starting on the single guide). Opening it fires the Pixel `InitiateCheckout` event.
2. The browser sends only product ids, email and phone to `POST /api/create-order`. The server looks up prices in `products.ts`, adds them up, and creates the Razorpay order. The browser never sends an amount.
3. Razorpay Checkout opens. Closing it without paying shows "No payment was taken". A failed payment lets the buyer retry.
4. On success the browser calls `POST /api/verify-payment`. The server checks Razorpay's signature (HMAC-SHA256, timing-safe), reads the products from the order, and returns a signed, 7-day link to `/thank-you`.
5. The Pixel `Purchase` event is sent right here, with the amount the server confirmed (₹99 or ₹149), once per order. `/thank-you` verifies the link on the server and shows download buttons only for what was paid for.
6. `GET /api/download` checks the link again and streams the PDF from `private-files/` as an attachment. Wrong or expired links never serve a file.
7. Razorpay also calls `POST /api/razorpay-webhook` (`payment.captured`, `order.paid`). If Resend is configured, the buyer gets an email with their link, even if they closed the tab.
8. `/get-my-downloads` lets a buyer enter the email they paid with. If a captured payment exists in the last 90 days, a fresh link is emailed. The page never reveals whether the email was found, and it never shows the link on screen. This needs Resend.

## Set up Razorpay (test mode first)

1. Sign up at [razorpay.com](https://razorpay.com) and open the Dashboard. Use the **Test Mode** toggle at the top.
2. **Account & Settings → API Keys → Generate Test Key.** Copy the Key ID into `NEXT_PUBLIC_RAZORPAY_KEY_ID` and the Key Secret into `RAZORPAY_KEY_SECRET` in `.env.local`. The secret is shown once, so save it.
3. Set `DOWNLOAD_TOKEN_SECRET` (see above).
4. Put your PDFs in `private-files/` (next section), then run `npm run dev`.
5. Open a product, click Buy, and pay with a Razorpay test method:
   - **Card:** `4111 1111 1111 1111`, any future expiry, any CVV, any name. Enter any OTP if asked.
   - **UPI:** use `success@razorpay` to succeed or `failure@razorpay` to test a failure.
6. You should land on `/thank-you` with the right download buttons, and the PDFs should download.

### Webhook

The webhook is what emails the download link and covers buyers who close the tab before the redirect.

1. Dashboard → **Account & Settings → Webhooks → Add New Webhook.**
2. **URL:** `https://YOUR-DOMAIN/api/razorpay-webhook`. For local testing, expose your machine with a tunnel such as `ngrok http 3000` and use that HTTPS URL.
3. **Secret:** type any long random string. Put the same string in `RAZORPAY_WEBHOOK_SECRET`.
4. **Events:** tick `payment.captured` and `order.paid`. Save.

The webhook rejects any request whose `X-Razorpay-Signature` doesn't match, and handling the same order twice is safe.

### Email (optional)

Sign up at [resend.com](https://resend.com), verify your sending domain, and create an API key. Set `RESEND_API_KEY` and `EMAIL_FROM`. Without them the site works, but no emails go out (the webhook logs that it skipped) and `/get-my-downloads` can't send links.

### Switch to live

1. Complete Razorpay's KYC and activate your account.
2. Turn off Test Mode, then **Generate Live Key** under API Keys.
3. In Vercel, replace `NEXT_PUBLIC_RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` with the live values.
4. Test and live webhooks are separate: add the webhook again in live mode, with the same URL, events and a secret that matches `RAZORPAY_WEBHOOK_SECRET`.
5. Redeploy, then make one real ₹99 purchase and refund it from the Dashboard to confirm everything works.

## Add PDFs and images

**PDFs** go in `private-files/` (a folder outside `public/`, so there is no direct URL). Use exactly these names, or change them in `products.ts`:

- `homework-bina-ladai-hinglish.pdf`
- `homework-without-fights-english.pdf`
- `homework-printable-pack.pdf`

Until a file exists, the thank-you page shows a "TODO: add private-files/…" box in place of that button. On Vercel the PDFs are deployed with the app, so commit them to a **private** GitHub repo. If your repo is public, anyone could read them, so keep it private.

**Images** go in `public/images/`:

| File | Size | Used for |
| --- | --- | --- |
| `cover-main.png` | about 1000 × 1414 (A5 portrait) | Main guide cover |
| `cover-printables.png` | about 1000 × 1414 | Printable pack cover |
| `cover-full.png` | about 1000 × 1414 (optional) | Full Edition cover |
| `og.png` | exactly 1200 × 630 | Link preview. If missing, a generated preview is used. |

## Set the Meta Pixel

Set `NEXT_PUBLIC_META_PIXEL_ID` in `.env.local` and Vercel, then redeploy. The pixel loads on every page **unless** localStorage `bcp-tracking-consent` is exactly `denied` (no key means on; `src/lib/consent.ts`). First-time visitors see a small dismissible notice that links to `/privacy`; closing it changes nothing. The opt-out is the "Ads measurement" switch on `/privacy`, which writes `denied`/`granted` to that key and applies at once (our events stop and Meta's script gets `consent revoke`). Events (all through `src/lib/pixel.ts`): `PageView`, `ViewContent` on product pages, `InitiateCheckout` when the checkout dialog opens, and `Purchase`. Every event carries an `eventID`.

**Purchase, browser:** sent from `/thank-you` only (`src/components/PurchaseEvent.tsx`), after the pixel has loaded and only for a server-verified `purchase` download token (a link re-sent by email never fires it). `value` is the token's amount in paise divided by 100, so a bundle order sends 149. `eventID` is the Razorpay order id. It fires once per order id (a refresh or a second tab does not repeat it). It is not sent from the pay button or dialog close.

**Purchase, server (Conversions API):** the Razorpay webhook, on `payment.captured`, posts the same `Purchase` to Meta with the same `event_id` (the order id), the real amount, INR, and hashed email and phone (`src/lib/server/meta-capi*.ts`). Meta counts the browser and server events as one sale. It does not send for buyers who switched off "Ads measurement" on `/privacy` (that choice is read at checkout and stored in the Razorpay order notes as `adConsent`). `fbp`, `fbc`, the browser's user agent and the buyer's IP are stored in the same notes, and `metaSent` is set once Meta confirms `events_received: 1`, so an order is never sent twice.

To turn it on: Events Manager > your pixel > Settings > Conversions API > Generate access token. Put it in Vercel as `META_CAPI_ACCESS_TOKEN` (Production) and redeploy. To test without affecting reports, also set `META_CAPI_TEST_EVENT_CODE` and watch Events Manager > Test events; remove it when done. Meta domain verification is a meta tag in `src/app/layout.tsx`, rendered on the server, independent of the pixel.

## Deploy to Vercel

1. Push this folder to a **private** GitHub repo (it contains your PDFs).
2. In Vercel, **Add New → Project**, import the repo. The defaults are correct.
3. Add every environment variable from the table above. Set `NEXT_PUBLIC_SITE_URL` to your real domain.
4. Deploy, then add your custom domain under Project → Settings → Domains.
5. Create the Razorpay webhook with your final domain.

## Where things are

- `src/data/products.ts`: products, prices, downloads
- `src/data/content.ts`: home page copy
- `src/lib/site.ts`: brand name, contact details, refund days
- `src/app/api/`: `create-order`, `verify-payment`, `download`, `razorpay-webhook`, `get-my-downloads`
- `src/lib/server/`: server-only code (Razorpay client, signing, email, rate limit)
- `src/components/CheckoutDialog.tsx`: the on-site checkout
- `src/app/thank-you/`, `src/app/get-my-downloads/`: buyer pages
- `private-files/`: the PDFs (never publicly served)
