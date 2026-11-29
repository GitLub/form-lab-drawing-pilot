# Primitive Drawing launch gates

The public beta remains at https://form-lab-drawing-beta.pages.dev/. No domain purchase, new repository, account creation or social publishing is included in this release.

## Before broad promotion and indexing

- Record a complete iPhone/Safari physical-device session: all modules, touch rotation, reveal, memory hiding, daily pause/resume, reload and SVG export.
- Check keyboard operation, visible focus, text zoom at 200%, contrast, and screen-reader labels/instructions. Record limitations and resolve blocking access problems; do not claim conformance without evidence.
- Run the voluntary pilot with 8–12 external adult drawing learners. Use anonymous participant codes in private notes. Request drawings/testimonials only with separate permission; never post identities, private contact details or raw research notes to this repository.
- Resolve blocking pilot findings; keep the product described as beta. Check current brand risk in INPI/WIPO and priority markets. Preliminary web search is not legal clearance.
- Confirm production HTTPS, static allowlist, privacy notice, local history compatibility and the Search Console verification tag after deployment.

Galaxy approval is an initial owner observation, not a complete device/accessibility audit. There is no evidence of external participants or measured learning yet.

## Enable indexing together, after the gates

1. Set the homepage robots meta to `index, follow`. Keep privacy, terms and 404 as `noindex`.
2. Replace the global X-Robots-Tag with page-specific noindex rules for privacy/terms/404; avoid a global noindex blocking the homepage.
3. Replace robots.txt with `User-agent: *`, `Allow: /`, and `Sitemap: https://form-lab-drawing-beta.pages.dev/sitemap.xml` on separate lines.
4. Build and upload only dist to the same Cloudflare Pages project. Verify the live meta, headers, robots, sitemap, canonical URL and HTTPS. Do not add hash modules as fake sitemap pages.
5. Submit the sitemap in the existing Search Console property and request homepage inspection. Submission does not guarantee indexing.

## Privacy and rollback

Keep `formlab.v02.history`, `formlab.v02.language`, global engine APIs and existing hash routes unchanged. Never clear site data for a rebrand. Do not transmit training records to analytics.

Retain previous commits and Cloudflare deployment versions. The previous production deployment was `150db167-8a80-42ee-8254-133499cfed8c`. Roll back through Cloudflare's deployment controls if a production blocker appears, then verify the stable URL. Roll back code through a new revert commit, not by rewriting public history. Use an anonymous/noreply author and committer and inspect commit metadata before every push.
