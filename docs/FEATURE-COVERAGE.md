# Feature coverage — verified source inventory

## Implemented in this archive
- Next.js 14 App Router, TypeScript, Tailwind, Arabic RTL storefront shell.
- PostgreSQL Prisma data model for catalog, users/roles, orders, manual payments/proofs, wallets, coupons, digital keys, CMS, translations, currencies, reviews, support, notifications, audit logs and webhook events.
- Customer registration and login with bcrypt password hashing and signed HttpOnly session cookies.
- First-administrator bootstrap endpoint protected by a one-time secret.
- Role/permission checks on admin APIs and protected admin layout.
- Database-backed product listing/search, add-to-cart, cart removal and server-side checkout price calculation.
- Manual payment method creation, checkout selection, proof submission validation, and administrator approve/reject review.
- Order status transition validation and history logging.
- Basic admin dashboard, product creation/deactivation API, order status UI, payment review UI and basic CMS page/section creation.
- Audit event helper and a unit test for order-state transitions.

## Not implemented or not verified as production-complete
- Complete admin CRUD for every entity and granular permission management UI.
- Full visual drag/drop page builder, live preview, version rollback, theme/card/animation editor.
- Secure file upload service and malware scanning; proof submission currently accepts a HTTPS file URL rather than uploading bytes.
- Stripe/PayPal live processing, SDK integration, verified signatures, idempotent reconciliation and refunds. Stripe webhook intentionally disabled (501).
- Complete wallet deposit/withdrawal and double-entry accounting services.
- Digital key encryption, reservation and one-time delivery workflow.
- Full localization/translation management and reliable FX-rate service.
- Email delivery, push notifications, supplier integration and customer support workflow.
- Full Playwright end-to-end, load, penetration and external security tests.
- Independent production deployment verification.

No production-payment readiness is claimed.
