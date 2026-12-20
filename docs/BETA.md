# 0.7.0-beta.1 release checklist

- [ ] GitHub Actions: schema validation, database setup, TypeScript, unit tests, production build and Playwright desktop/mobile.
- [ ] Review browser screenshots and repeat key workflows manually.
- [ ] Integration-test block and collection permissions, upload limits, auth rate limits and notification privacy.
- [ ] Review dependencies, security headers, content moderation capacity, account reporting and recovery, abuse/rate limits across endpoints and user data retention.
- [ ] Backup and review database migration; configure HTTPS origin.
- [ ] Only after checks pass, deploy manually with a separate PostgreSQL instance.

Known constraints: public pins are public even if saved in a private board; blocking filters signed-in views and prevents social interactions but does not make public data private. Database-backed media is a beta compromise; migrate to object storage before scale. No public deployment is performed by the workflow.

Dependency audit is a release gate as well. If a security advisory requires a major framework or ORM upgrade, validate it on the beta branch before deploying. Run `npm audit --omit=dev`; unresolved high-severity findings block public deployment.
