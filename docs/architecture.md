# Architecture

Static site, no build step. Everything is served as-is from the repo root.

- index.html: markup. Sections are filled by app.js.
- styles.css: design system (CSS variables, light/dark via data-theme).
- app.js: ES module. Loads config.json and data/portfolio.json, falls back to built-in sample data if either is missing. Renders content, theme, nav, project search/filter, install prompt, share, toasts.
- js/workers/data-worker.js: project filtering off the main thread. app.js falls back to local filtering if the worker fails.
- service-worker.js (sw.js is an alias): precaches the shell, network-first navigation with offline fallback, stale-while-revalidate for assets. Never skips waiting by itself; the page shows a Refresh toast.
- sw-register.js: registers the worker and emits pwa:* events.
- scripts/generate-assets.js: builds icons, favicon, hero and social images from miliko.png.

All URLs are relative, so the same files work under /miliko/ (GitHub Pages) and at a domain root.
