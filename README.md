# Pushpin
A visual discovery and sharing platform for exploring ideas, curating collections and sharing creative work.

## Development
Node.js 22 and PostgreSQL are required. Copy .env.example to .env and configure DATABASE_URL and APP_ORIGIN.

    npm ci
    npm run db:push
    npm run db:index
    npm run dev

Open http://localhost:3000.

## Beta validation
Run npm test, npm run typecheck, npm run build, then npm run test:e2e with an isolated PostgreSQL database and Chromium installed. The beta-validation GitHub Actions workflow runs these checks without deploying.

## Deployment
The 0.8 beta is not approved for public deployment. See docs/BETA.md for remaining release gates. Render requires a separate PostgreSQL database and a configured HTTPS APP_ORIGIN. Disable automatic deployments until the beta has passed validation. Do not use db push on an existing production database without a backup and reviewed migration.
