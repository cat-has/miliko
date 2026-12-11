// Shared constants for ES-module code. app.js reads config.json directly;
// keep these values in sync with it (or import from js/config.js).
const SITE_URL = 'https://githubbest729.github.io/Milliko/';

export const SITE = Object.freeze({
  name: 'Milli Centh',
  url: SITE_URL,
  basePath: new URL(SITE_URL).pathname,   // '/Milliko/' (derived, can't drift from url)
  heroImage: 'assets/images/miliko.png',
  social: Object.freeze({
    facebook: 'https://www.facebook.com/millicenthluyas.smith',
    github: 'https://github.com/githubbest729/Milliko'
  })
});

/** Absolute public URL for a path, e.g. absoluteUrl('privacy-policy.html'). */
export const absoluteUrl = (path = '') => new URL(path.replace(/^\//, ''), SITE.url).href;
