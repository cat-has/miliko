# Milliko — Milli Centh portfolio

Installable, offline-capable portfolio PWA. Live: https://cat-has.github.io/miliko/

## Edit content
Change data/portfolio.json (about, skills, projects, timeline, testimonials) and config.json. Bump `VERSION` in service-worker.js after each content change so installed copies update.

## Regenerate images
Put the source photo at miliko.png, then:

    npm install
    npm run assets

## Test and run locally

    npm test
    npm run serve

## Deploy
Push to main. The GitHub Actions workflow publishes to GitHub Pages (Settings > Pages > Source: GitHub Actions).
