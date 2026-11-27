# FORM LAB — drawing practice beta

Free browser-based drawing practice on paper, in Portuguese and English. Working name; independent project. No sign-up or payments.

Four modules: Warm-up, Form Lab, Challenges and Daily Practice. Five geometric forms, adjustable dimensions, perspective and orthographic views, vanishing guides and local daily history.

## Run and check

Requires an existing Node.js installation. No package installation or dependencies.

- Run tests: npm test
- Build: npm run build
- Preview the built static site: npm start, then http://127.0.0.1:4174
- Cloudflare Pages: framework None, build command node build.cjs, output directory dist.

Only the explicit static allowlist in build.cjs goes into dist. No reports, credentials, old versions or test files are served.

## Routes and privacy

The modules use /#warm, /#lab, /#challenges and /#daily. Language is selected in the header. Privacy and use limitations are available in both languages at privacy.html and terms.html.

The browser keeps only language and local date/difficulty completion records. Hosting connection processing is described in the privacy notice. No drawing uploads, user accounts, external libraries or bundled fonts.

## Beta limits

Student research, real Android/iPhone touch, Safari and screen reader testing remain pending. Local completion does not measure learning. No full accessibility conformance is claimed. The provisional name has not been cleared as a trademark; search indexing is intentionally disabled during this pilot.

Report module, language, browser, device, exact steps and expected behavior in an issue; do not include personal data. See LICENSE for use permissions; this is not an open-source licensing release.

## Hosting and monitoring

Public beta: https://form-lab-drawing-beta.pages.dev/

Cloudflare Pages uses Direct Upload. Build locally and upload only the contents of dist as a ZIP through the existing project. Commits in this repository do not deploy automatically. Cloudflare Web Analytics is enabled and injected by the hosting platform; the CSP permits only its script and measurement endpoints in addition to same-origin resources. The Search Console verification meta tag is public verification material and must be retained. Indexing remains disabled during the provisional-name pilot.
