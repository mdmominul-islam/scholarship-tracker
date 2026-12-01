# StudyPath security audit

Audit date: 2026-12-01  
Latest verified main commit: `a029f417ac63c75e9153fa7e5c181779f72b56b8`  
Deployment model: Astro static site on GitHub Pages.

## Scope and limitations

This review inspected the current repository tree, application routes, Astro layout, legacy root `index.html`, workflows, package metadata, DAAD scraper and the first 121 commits exposed by the repository API. The merged GitHub Actions pipeline ran a clean dependency install, `npm audit --audit-level=high`, Astro build and data validation successfully on the security-hardening commit. Gitleaks scanned the full Git history (`fetch-depth: 0`) and passed on the security PR and main branch. This is a strong automated review, but not a guarantee against every secret format or false negative. No independent dynamic penetration test or external HTTP header scan was run.

GitHub Pages serves static files. The application has no server-side account system, database, authentication, admin API or protected route. Client-side route hiding, password hashing in browser JavaScript, RBAC in localStorage, and client-side rate limiting would not create real access control. Do not add an admin login or store privileged credentials in this frontend. If private administration is needed, use a separate authenticated backend or managed identity provider and enforce authorization on the server for every protected operation.

## Findings

### Fixed in this hardening branch

- Workflow permissions are now read-only by default. Pages write and OIDC token permissions are scoped to the deploy job; the DAAD candidate workflow's contents-write permission is scoped to its capture job.
- Third-party GitHub Actions used by these workflows are pinned to reviewed commit SHAs rather than floating major-version tags.
- Node dependencies are set to exact direct versions. The CI workflow generates a temporary lockfile, performs a clean `npm ci` install and runs `npm audit --audit-level=high`.
- Python scraper dependencies are pinned in `requirements.txt`; the scraper workflow installs only that file and runs `pip check`.
- The DAAD scraper's requests are directed to the configured official DAAD origin. Redirects are disabled and unexpected hosts/schemes are rejected, reducing the risk of a compromised upstream response redirecting the CI runner to an arbitrary host.
- Dependabot configuration is added for npm, pip and GitHub Actions dependency updates.
- Secret-file ignore patterns are strengthened.
- Full-history Gitleaks scan is part of CI and passed on the security PR and main branch.
- Browser-side CSP and referrer metadata were added; the theme script was externalized to remain compatible with the CSP.
- Dynamic source links in homepage, search, directories and version explorer now accept HTTPS URLs only.

### Risks that remain / require platform or owner action

- `package-lock.json` is now committed. CI uses `npm ci` against the committed lockfile and runs `npm audit --audit-level=high` before building.
- A static GitHub Pages site cannot set arbitrary HTTP response headers from Astro. The site now emits a restrictive meta CSP and referrer policy, and dynamic external links are limited to HTTPS URLs. A meta CSP is not equivalent to an HTTP response header: directives such as frame-ancestors and HSTS cannot be enforced this way. Important headers such as HSTS, frame-ancestors, Permissions-Policy and server-side rate limits require a host/proxy that supports response headers.
- The legacy root `index.html` is retained as an archival/static file and contains old client-side features, localStorage, and a third-party FormSubmit endpoint. It is not the Astro source for the deployed route, but remains publicly accessible in the repository. Review whether it must remain at repository root; if it is only an archive, move it under a non-published archive path in a separately reviewed change.
- Catalogue values are rendered into HTML by client-side templates. Existing escape helpers are present in major renderers, but this pattern is fragile. Prefer DOM `textContent` and element creation for untrusted text, and validate all outbound links using `new URL` with an HTTPS allowlist. Data is public and is not confidential.
- Browser `localStorage` is not a secure vault. Treat all saved notes, application details and backups as sensitive user data; never store passwords, passport numbers, payment data or identity documents there.
- The contact page creates a `mailto:` draft and does not submit to a server. No server endpoint exists to rate-limit or authenticate.
- GitHub Pages is public. The catalogue, version manifests, source snapshots and all Git history are public by design. Do not put private data or secrets in them.

## Secrets and history

The current tree contains no obvious `.env`, private-key, service-account or credentials file. `.gitignore` excludes environment files. Gitleaks scanned the complete Git history in CI and reported no findings on the security PR and main branch. Enable GitHub Secret Scanning and Push Protection as an additional platform layer if available. If a credential is suspected despite the clean scan, revoke/rotate it immediately; deleting the current file does not remove it from Git history.

## Authentication, authorization and database

Not applicable to the current static site: there is no user account, server-side session, privileged endpoint or database. No admin route should be treated as private. To add private administration, deploy a backend or managed service with server-side authentication, secure password hashing (Argon2id or bcrypt through a trusted provider), session protections, role checks on every request, CSRF protection where cookies are used, and audit logging.

## Recommended hosting controls

For stronger HTTP security headers, deploy behind a platform that supports response-header configuration. At minimum configure a tested Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options: nosniff, Referrer-Policy, frame-ancestors / X-Frame-Options, and a restrictive Permissions-Policy. Test CSP against the site's inline scripts/styles and third-party resources before enforcement. Do not assume a meta tag can replace all response headers.

## Verification required before declaring complete

1. Enable GitHub Secret Scanning and Push Protection as additional owner-controlled protections, if available.
2. Test the deployed site's actual HTTP response headers using an external security-header scanner; GitHub Pages does not let this repository set every required response header.
3. Decide whether the legacy root `index.html` must remain publicly accessible. It is currently retained to avoid breaking existing users or links.
4. If private admin features are required, design and deploy a trusted backend before adding login, roles or passwords. The current site has no authentication, database or private admin routes.
