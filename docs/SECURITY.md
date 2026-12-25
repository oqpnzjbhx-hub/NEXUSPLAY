# Security baseline
- Enforce authentication and permission checks server-side for every protected route; hiding a button is not authorization.
- Hash passwords with Argon2id (wire an audited implementation before enabling credential login); use secure, HttpOnly, SameSite cookies and HTTPS.
- Validate all inputs with Zod; use parameterized Prisma queries; enforce upload size, extension and detected MIME type.
- Never store card PAN/CVV. Use hosted/tokenized payment pages from PCI-compliant providers.
- Verify webhook signatures against raw request bytes; persist provider event IDs uniquely and process idempotently.
- Wallet balances must only change in serializable database transactions alongside immutable ledger entries.
- Keep secrets out of source control; rotate credentials; use least-privilege RBAC and audit sensitive actions.
- Back up PostgreSQL, test restores, monitor errors and rate-limit authentication and payment endpoints.
