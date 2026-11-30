# Primitive Drawing Learning Academy v0.3 test

A separate test release of the Learning Academy, built on the existing Primitive Drawing / FORM LAB engine. No dependencies, sign-up, payments or drawing uploads. The production beta remains unchanged at https://form-lab-drawing-beta.pages.dev/.

Twelve guided lessons are implemented in English: four in Line Control, four in Primitive Forms and four in Perspective. Levels 4–7 are explicitly marked as planned. Each lesson has instructions, a study example, a drawing task, a visual guide and self-review checks. Paper is fully supported; an optional pointer-based screen pad offers undo and clear. There is no automated grading or certification.

Four modules: Warm-up, Form Studio, Challenges and Daily Practice. Five geometric forms, adjustable dimensions, perspective and orthographic views, vanishing guides and local daily history.

## Run and check

Requires an existing Node.js installation. No package installation or dependencies.

- Run tests: npm test
- Build: npm run build
- Preview the built static site: npm start, then http://127.0.0.1:4183
- Cloudflare Pages: framework None, build command node build.cjs, output directory dist.

Only the explicit static allowlist in build.cjs goes into dist. No reports, credentials, old versions or test files are served.

## Routes and privacy

The Academy uses /#academy and /#academy/LESSON_ID, and is the default entry point. The existing /#warm, /#lab, /#challenges and /#daily routes remain available, with the original PT-BR/EN preference. The Academy interface is English. New users start in English; stored legacy preferences are retained for the original modules.

The Academy stores only recognized lesson identifiers and completion dates under formlab.v03.academy. Export and import a small JSON progress file to transfer or back up those records. Import sanitizes fields, validates dates and merges existing records. Drawings remain in memory in this tab and are neither stored nor exported with progress. The separate formlab.v02 history and language keys are preserved. Storage failures fall back to in-memory progress with an explicit notice.

## Beta limits

Physical mobile devices, Safari/iOS, screen readers, learner research and broader accessibility validation remain pending for this new release. A self-reviewed lesson does not measure learning. No full accessibility conformance or brand clearance is claimed. Levels 4–7, account sync, automated feedback, payments and advanced intersections are not part of this test release.

Report module, language, browser, device, exact steps and expected behavior in an issue; do not include personal data. See LICENSE for use permissions; this is not an open-source licensing release.

## Hosting and monitoring

The test build must be uploaded to a separate preview/staging project. Do not replace the production Cloudflare project. Upload only the 19 allowlisted files in dist, with no repository metadata or documentation. Indexing is disabled in HTML, headers and robots.txt. The test build removes the production canonical URL and Search Console tag, and has no analytics integration.

Development branch: learning-academy-v0.3, based on production source 24cb64e. Keep the existing production deploy and main branch unchanged until the test version is reviewed. Use anonymous/noreply authorship for public commits. See AUDIT-V03.md and CHANGELOG.md for changes, evidence and limits.

The geometry and projective guide engines are reused unchanged. Perspective teaching diagrams translate box vertices and project them through the existing camera; they do not introduce a second camera model. The original four Warm-up examples are shared through warmup.js rather than duplicated. Dimension controls now use 0.05 steps so original dimensions such as 1.15 and 2.25 are represented exactly.
