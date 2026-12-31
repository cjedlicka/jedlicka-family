# jedlicka-family

The Jedlička family history site, served at **eduard.jedlicka.net**. It starts with
*Eduard Jedlička — The Sound of Czech New York*; later chapters (for example his sons
Charles, Edward and Rudolph) are added here as folders. Research and content: Filip Šír.

`jedlicka.net` and `www.jedlicka.net` are attached here for now and redirect to
eduard.jedlicka.net. When the main domain gets its own content, they move to a separate project.

## Contributing

`main` is protected: changes go in through a pull request, which Chris reviews. Merging it
publishes the site. Edit or upload files on GitHub (or push a branch), then open a pull request.

Each pull request gets two automatic checks:

- **Build check**: linked files and sections exist, and Cloudflare can package the site.
- **Claude review**: Claude comments with any problems it finds. It runs when the pull request is
  opened, reopened or marked ready, and skips drafts and pull requests from forks. It never edits,
  approves or merges.

## Layout

| Path | Purpose |
|------|---------|
| `public/` | **Everything in here is published.** `index.html`, CSS/JS, icons, `assets/`. |
| `public/_headers` | Security headers (CSP, HSTS, etc.) applied by Cloudflare. Not served as a file. |
| `.github/` | The pull request checks. Never deployed. |
| `archive/` | Earlier versions and working files. Tracked in git, **never deployed**. |
| `wrangler.jsonc` | Cloudflare Worker config (static assets only, canonical domain `eduard.jedlicka.net`; `jedlicka.net`, `www.` and `ed.` redirect to it via a Cloudflare Redirect Rule). |

## Publishing

Every change that lands on `main` (a merged pull request, or a push by Chris) is deployed
automatically by Cloudflare Workers Builds (about 1 minute).
Build status: the check on each commit in GitHub, or Cloudflare dashboard → Workers & Pages → `jedlicka-net` → Deployments.
(The Cloudflare Worker keeps its original name, `jedlicka-net`, from before the repo was renamed.)

## Preview locally

```sh
npx wrangler dev        # http://localhost:8787
```

## Notes

- When changing CSS/JS, bump the file name / `?v=` query in `index.html` (e.g. `styles-v12.css?v=12`) so browsers fetch the new version.
- The Content-Security-Policy only allows files from this site. If you add an external
  resource (e.g. Google Fonts, an embedded video), add its origin to the CSP in `public/_headers`.
- Files in `archive/` are published along with the site, at `eduard.jedlicka.net/archive/`.
