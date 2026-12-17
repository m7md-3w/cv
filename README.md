# cv

My bilingual (English / Arabic) CV: one scrollable page, a live map of my homelab, and two
generated PDFs. Live at **https://cv.3node.net**.

Built with Vue 3 + TypeScript and [Claude Code](https://claude.com/claude-code) as pair programmer.

## How it works

| | |
|---|---|
| `src/content/` | Every text, written once in both languages (`{ en, ar }`). A missing translation is a type error. |
| `src/components/` | The page. Layout never mirrors; only text follows its language direction. |
| `src/print/` | The PDF version: same data, shorter, one ATS-friendly column. |
| `src/data/homelab.json` | Fallback copy of the homelab snapshot; the live one comes from `VITE_HOMELAB_URL`. |
| `public/certificates/` | Redacted certificates (+ `thumbs/` for hover previews). |
| `scripts/` | PDF rendering, redaction and preview tools. |

```bash
npm ci
cp .env.example .env.local     # contacts for local builds (never committed)
npm run dev                    # site
npm run build                  # site + print build + dist/cv-en.pdf, dist/cv-ar.pdf
```

**Privacy by design:** contacts come from env/CI secrets; the email is decoded in the browser; the
phone number is compiled only into the PDF build (CI fails if it ever reaches the site); ID numbers
and personal details are redacted from certificates with `scripts/redact_certs.py`, whose personal
settings stay local.

**Versioning:** the PDFs, file names (`Mohammed-Omar-CV-EN-2026-11.pdf`) and "Last updated" use the date and
commit of the last change to `src/content`, `src/print` or `public/certificates`, not the build time.

**Download counts:** `functions/cv-*.pdf.ts` serve the PDFs and log one anonymous row per download to the
`cv-stats` D1 database (pdf, source, country, referring domain, browser family, bot flag; never IPs).
`npm run stats` prints a report.

**Deploy:** every push to `main` runs `.github/workflows/deploy.yml` (build → PDFs → Cloudflare Pages).
New certificate: redact it, then `uv run scripts/cert_thumbs.py` and commit.

## License

The code is [MIT](LICENSE). My CV content is not: the texts in `src/content/` and the certificates in
`public/certificates/` are personal, so please replace them with your own if you reuse this project.
