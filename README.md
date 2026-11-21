# eduard.jedlicka.net

Static site: *Eduard Jedlička — The Sound of Czech New York*.

## Layout

| Path | Purpose |
|------|---------|
| `public/` | **Everything in here is published.** `index.html`, CSS/JS, icons, `assets/`. |
| `public/_headers` | Security headers (CSP, HSTS, etc.) applied by Cloudflare. Not served as a file. |
| `archive/` | Earlier versions and working files. Tracked in git, **never deployed**. |
| `wrangler.jsonc` | Cloudflare Worker config (static assets only, canonical domain `eduard.jedlicka.net`; `jedlicka.net`, `www.` and `ed.` redirect to it via a Cloudflare Redirect Rule). |

## Publishing

Push to `main` and Cloudflare Workers Builds deploys it automatically (about 1 minute).
Build status: Cloudflare dashboard → Workers & Pages → `jedlicka-net` → Deployments.

## Preview locally

```sh
npx wrangler dev        # http://localhost:8787
```

## Notes

- When changing CSS/JS, bump the file name / `?v=` query in `index.html` (e.g. `styles-v12.css?v=12`) so browsers fetch the new version.
- The Content-Security-Policy only allows files from this site. If you add an external
  resource (e.g. Google Fonts, an embedded video), add its origin to the CSP in `public/_headers`.
