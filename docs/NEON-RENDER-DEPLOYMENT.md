# Deploy NEXUSPLAY with Neon + Render

## Database configuration
- `DATABASE_URL`: Neon pooled PostgreSQL connection string (hostname contains `-pooler`).
- `DIRECT_URL`: Neon direct PostgreSQL connection string, used by Prisma for schema operations/migrations.
- Keep both in your host's secret environment settings. Never commit credentials.
- The Neon Data API and Neon Auth are not required by this codebase; Prisma uses PostgreSQL directly and the app retains its existing auth implementation.

## Render
- Runtime: Node
- Build: `npm install && npx prisma generate && npm run build`
- Start: `npm start`
- Set `APP_BASE_URL` to the deployed HTTPS URL.
- Add `KEY_ENCRYPTION_SECRET` as a base64-encoded random 32-byte value and back it up securely.
- Generate and commit a reviewed initial Prisma migration before production; deploy it with `npx prisma migrate deploy`.

## Important limitations
Render's free service can sleep and has ephemeral local storage. The current proof-upload implementation stores files on the local filesystem, so configure durable private object storage before accepting real uploads/payments. Free hosting is for testing and may have usage limits. Configure Stripe/PayPal only after setting up HTTPS and testing provider sandbox webhooks.
