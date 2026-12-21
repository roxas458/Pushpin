# Pushpin 0.8.0-beta.1 — validation gates
This branch is a release candidate, not an approved production deployment.
- [ ] CI passes: schema, PostgreSQL, unit tests, TypeScript, build, browser tests, dependency audit.
- [ ] Review desktop and mobile layouts and test on real devices, including Safari.
- [ ] Test media limits, blocks, account deletion, moderation, notifications and privacy with multiple accounts.
- [ ] Load-test media upload and full-text search against a representative database; inspect query plans.
- [ ] Review minor safety: age-appropriate content rules, report workflows, moderation staffing, and abuse prevention before opening registration.
- [ ] Review database migration and backup. Existing user preferences are not overwritten. New accounts default to comments and personalization off. Collections default to private.
- [ ] Only after checks pass, deploy manually with a separate PostgreSQL database and HTTPS APP_ORIGIN. No automatic deployments are configured.
## Limits
Media remains in PostgreSQL (WebP, optional small thumbnails; AVIF input is converted to WebP). Existing pins have no thumbnail or hash until backfilled. Visual similarity uses a simple difference hash, not a semantic model. Trending and opt-in recommendations rank a bounded recent candidate set. Notifications use 30-second polling, not push/WebSocket. Global registration rate limiting is a temporary cap, not bot detection. Public posts are public even if saved to a private collection. Deletion removes associated database data; previously downloaded content and backups require separate retention policies.
