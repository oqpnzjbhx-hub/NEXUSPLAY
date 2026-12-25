# Deployment checklist
1. Provision PostgreSQL and a managed host supporting Node 20.
2. Set environment variables from `.env.example` in the host secret manager.
3. Run `npx prisma migrate deploy` during release.
4. Configure HTTPS, domain, secure cookies and allowed origins.
5. Configure object storage, email and payment providers; register webhook URLs and verify signatures.
6. Run CI, smoke tests and database backup/restore test.
7. Bootstrap first administrator with a one-time secret, then disable bootstrap.
8. Enable monitoring, alerts, retention policies and incident response procedures.
