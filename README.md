# NEXUSPLAY — Node.js Storefront & Admin Foundation

Arabic RTL Next.js 14 / TypeScript / PostgreSQL / Prisma application. This package contains a functional application foundation with real database-backed catalog, account registration/login, signed HTTP-only sessions, role-protected administration, database cart, server-side checkout repricing, manual payment-method setup, payment-proof review, order lifecycle transitions, CMS page creation with drag-and-drop section ordering, private proof uploads, AES-256-GCM encrypted digital-key inventory and controlled fulfillment, wallet deposit/withdrawal requests with a transactional ledger, Stripe PaymentIntent/webhook processing, PayPal order creation/server-side capture, and audit events.

> **Production status:** This is not a finished, audited global marketplace. Live payment processing still requires merchant credentials, provider dashboard configuration, HTTPS deployment and end-to-end sandbox verification. The visual editor supports creating pages and reordering/editing supported section blocks, but it is not a freeform pixel-level website designer. Wallet requests are reviewed by administrators and posted to a ledger; withdrawals are not automatically sent to an external bank. Digital-key fulfillment is manual/admin-triggered after payment and uses AES-256-GCM encryption. Private uploads are stored outside the public web root on the application filesystem; production hosts must provide persistent private storage or configure a durable storage adapter. Full translation coverage, automatic FX rates, email delivery, malware scanning, and comprehensive independent security/E2E testing remain outside this build. Do not accept live payments until provider credentials, HTTPS, provider-side webhook configuration, sandbox transactions and independent end-to-end verification are complete.

## Requirements
- Node.js 20 LTS or newer
- PostgreSQL 14+
- npm

## Setup
1. Create a PostgreSQL database and user (Neon is supported).
2. Copy `.env.example` to `.env`.
3. Set `DATABASE_URL` to the Neon pooled connection string (hostname includes `-pooler`) and `DIRECT_URL` to the direct, non-pooled Neon connection string. Keep both private; do not commit `.env`. For other PostgreSQL providers, use the provider connection URL for both if it does not offer a separate direct endpoint.
4. Set `AUTH_SECRET` (at least 32 random characters), and a one-time `BOOTSTRAP_ADMIN_SECRET`.
5. Install packages: `npm install`.
6. Set `KEY_ENCRYPTION_SECRET` to a base64-encoded random 32-byte key. Keep it permanently backed up; losing it makes stored digital keys unrecoverable.
7. Generate Prisma client: `npx prisma generate`.
8. Create/update schema: `npx prisma db push` (for local evaluation) for a quick initial database setup, or run `npx prisma migrate dev --name initial` in a development environment to generate the complete initial migration; commit that generated `prisma/migrations` directory and use `npx prisma migrate deploy` in production.
9. Start development server: `npm run dev`.
10. Create the first administrator using the endpoint below. Do not expose the one-time secret publicly.

### Create first administrator
Send a POST request to `/api/auth/bootstrap-admin` with JSON:

```json
{
  "secret": "YOUR_BOOTSTRAP_ADMIN_SECRET",
  "name": "Store Administrator",
  "email": "admin@example.com",
  "password": "A-long-unique-password-12+"
}
```

After successful creation, rotate or remove `BOOTSTRAP_ADMIN_SECRET`. The bootstrap endpoint refuses to create another SUPER_ADMIN once one exists.

## Main routes
- `/` storefront
- `/games` catalog
- `/products/[slug]` product detail
- `/cart` authenticated cart
- `/checkout` checkout with enabled manual payment methods
- `/login` and `/register`
- `/account` customer account and orders
- `/admin` protected administration dashboard
- `/admin/products`, `/admin/orders`, `/admin/payments`, `/admin/cms`, `/admin/wallets`, `/admin/reports`, `/admin/settings`

## API examples
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/products?q=search`
- `POST /api/cart/items` (authenticated JSON: `{ "productId": "...", "quantity": 1 }`)
- `POST /api/checkout` (authenticated JSON: `{ "paymentMethodId": "..." }`)
- `POST /api/uploads` (authenticated multipart upload; private image/PDF proof storage)
- `POST /api/payment-proofs` (authenticated; requires owned private-upload URL)
- `POST /api/payments/stripe/intent` and signed `/api/webhooks/stripe`
- `POST /api/payments/paypal/create` and `/api/payments/paypal/capture` (approval redirect returns to checkout for server-side capture)
- `POST /api/admin/digital-keys` (encrypted key import)
- `POST /api/admin/orders/[id]/fulfill` and `GET /api/orders/[id]/keys`
- `POST /api/wallet/requests` and `POST /api/admin/wallet-requests/[id]`
- `POST /api/admin/products` (catalog.write permission)
- `POST /api/admin/pages` (cms.manage permission)
- `POST /api/orders/[id]/status` (orders.manage permission)

## Deployment
Deploy on a Node.js-capable host with PostgreSQL. Set environment variables in the host dashboard, run `npx prisma generate` and apply reviewed migrations during deployment, then run `npm run build` and `npm start`. Configure a persistent private disk mounted at the application `storage/private` directory (or replace the local adapter with durable object storage) because ephemeral filesystems can erase payment proofs after redeploy. Set `PAYPAL_ENV=sandbox` for testing; use `live` only after configuring a verified merchant account. Configure Stripe webhook URL `/api/webhooks/stripe` for `checkout.session.completed`, `payment_intent.succeeded`, and `payment_intent.payment_failed` events. Never expose provider secrets to the browser. A traditional PHP-only shared host such as standard ByetHost plans cannot run this Node.js application.

## CI and checks
- `npm run typecheck`
- `npm test`
- `npm run build`

CI uses `npm install` because this archive does not include a generated npm lockfile. The current delivery environment could not complete dependency installation due to a package-registry timeout; therefore `npm run build`, TypeScript typecheck and automated tests have not been executed here. Run them in a network-enabled Node.js environment, commit the generated package-lock.json, then switch CI to `npm ci`.

## Security notes
- Passwords are hashed with bcrypt.
- Sessions are signed, HTTP-only cookies.
- Admin APIs check database-backed roles/permissions.
- Order totals are recalculated from database prices on the server.
- Payment proofs are never automatically considered paid; a privileged reviewer must approve them.
- Stripe webhook verifies signatures, applies a five-minute timestamp tolerance and records provider event IDs for idempotent processing. Live use still requires dashboard configuration and sandbox verification.
- Do not store card PAN/CVV in this application.


## Newly integrated workflows

### Visual page editor
`/admin/cms` supports page creation, editing, publication state, supported content blocks, drag/drop reordering (with up/down controls for touch devices), and deletion. It intentionally stores structured configuration rather than executing arbitrary HTML/JavaScript.

### Private proof uploads
Authenticated users upload PNG/JPEG/WebP/PDF files (5 MB max) through `/api/uploads`. The server inspects file signatures and stores them under `storage/private`, outside `public`. Files are served through an authenticated endpoint. Mount persistent storage in production and add malware scanning before accepting untrusted public traffic.

### Digital keys
Generate a base64 32-byte key (`openssl rand -base64 32`) for `KEY_ENCRYPTION_SECRET`. Administrators import keys through `/api/admin/digital-keys`; keys are encrypted using AES-256-GCM. After payment approval, an authorized administrator calls `/api/admin/orders/{id}/fulfill`. The customer can retrieve assigned keys only from their own completed order. Back up the encryption key securely.

### Wallet requests
Customers submit deposit/withdrawal requests. Administrators approve or reject them. Approved requests post immutable transaction records and update balances in a database transaction. Actual external bank transfers remain an operational task and must be performed separately.

### Stripe and PayPal
Stripe PaymentIntents are created server-side; the webhook validates the Stripe signature and processes event IDs idempotently. PayPal uses server-side OAuth, order creation, capture, and amount/currency verification. Both integrations require real merchant credentials, provider configuration, HTTPS and sandbox tests. The application does not store card numbers or CVV.


## Neon + Render free deployment
This project uses Prisma with PostgreSQL directly. It does **not** need `@neondatabase/neon-js`, Neon Data API, or Neon Auth: the existing application authentication and database access are implemented through Prisma. Do not enable the Neon Data API for this app unless you intentionally redesign the data layer and configure row-level security.

1. In Neon, copy the **pooled** connection string and put it in `DATABASE_URL`; copy the **direct** connection string and put it in `DIRECT_URL`. Both must use TLS (`sslmode=require`). Never paste either secret into source files or commit `.env`.
2. In Render, create a Web Service from this repository and use the included `render.yaml`, or set build command to `npm install && npx prisma generate && npm run build` and start command to `npm start`.
3. Add all required environment variables from `.env.example` in Render's Environment page. Set `APP_BASE_URL` to the public Render URL and set payment provider webhook URLs only after HTTPS is active.
4. Before first production launch, create and review a Prisma migration in a development environment, commit `prisma/migrations`, then deploy with `npx prisma migrate deploy` (do not use `db push` as the production migration strategy).
5. Render's free web service may sleep when idle and its local filesystem is ephemeral. This application stores payment-proof uploads locally by default, so configure durable private object storage before accepting real customer uploads or payments. Neon stores the relational database, not uploaded files.
6. Test registration, admin bootstrap, product/order flows, private upload access, and payment-provider sandbox webhooks before launch. A free deployment is suitable for evaluation, not a guarantee of production availability.

## Ready-to-use Neon + Render setup
See [`NEON-RENDER-READY.md`](./NEON-RENDER-READY.md). Run `bash scripts/setup-neon.sh` to generate the local `.env` automatically using the Neon endpoint details supplied for this project. The script asks for a newly rotated database password and generates the application secrets. Never commit `.env`.
