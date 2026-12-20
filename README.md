# NEET Sahyata site source

Source for the `snowy-wave-d9b7` Cloudflare Worker (`neetsahyata.in`).

## Add a new article without overwriting others

1. Append one object to `blog/posts.json` (do not replace the file).
2. Optional fields for adapted posts:
   - `sourceName` — original source name
   - `sourceUrl` — original link
   - `category: "Curated Reads"` for adapted pieces
3. Commit and push to `main` (or open a PR).
4. The workflow runs `node scripts/build-blog.js`, which writes only the new `/blog/posts/<slug>.html` and updates `sitemap.xml`. Existing posts are left as-is.

Canonical and sitemap URLs drop the `.html` suffix:

`https://neetsahyata.in/blog/posts/<slug>`

## Homepage cards

`scripts/home-latest-guides.js` reads `/blog/posts.json` and fills the 3 latest cards into `#latestGuidesGrid`. Include the script on the homepage and give the grid that id.

## Cloudflare auto-deploy

This repo deploys the Worker `snowy-wave-d9b7` on push to `main`.

One-time setup in GitHub → Settings → Secrets:

- `CLOUDFLARE_API_TOKEN` — token with Workers Scripts edit
- `CLOUDFLARE_ACCOUNT_ID` — `a75079f46177b26b079d2a5ccf221cc8`

Then merge a PR or push to `main` to publish.
