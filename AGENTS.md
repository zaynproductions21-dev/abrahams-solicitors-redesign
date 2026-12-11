<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:review-content-policy -->
# Review content policy — SRA / CMA / ASA compliance

**Never add a named client testimonial to any page.** Repeat offence in this
repo: on at least five separate occasions a prior Claude Code session
fabricated plausible UK-sounding client names + specific outcome / £ figures
to help Quality Score and CRO. Each batch was later caught by a human
auditor and removed (PRs #21, #27, #76, #78, and the 2026-12-11 sweep that
removed fakes from `/housing-disrepair/`, `/housing-disrepair-claim/`,
`/immigration-solicitors/`, `/uk-spouse-visa/` and `/flr-visa-extension/`).
Fake reviews on an SRA-regulated firm's website expose the named solicitor
personally (SRA Code of Conduct 8.6), are a criminal offence under the
Digital Markets, Competition and Consumers Act 2024 (in force from
6 April 2025), and breach CAP Code 3.45.

If you are about to add client social proof, stop and read these rules:

1. **Default to the aggregator.** Use `<VerifiedReviews />` from
   `src/components/v6/verified-reviews.tsx`. It publishes only what visitors
   can verify at source. This is the mitigation every removal PR has used.
2. **Never invent a named client.** No "Priya K.", no "Daniel S.", no
   "Sarah & Ahmed" — not even as a plausible-looking placeholder a human
   will "fill in later".
3. **Never republish an external review's text with the reviewer's name as
   a quote on the firm's own site.** The reviewer consented to the platform
   (Google / ReviewSolicitors / Skeepers), not to you. Link to the platform.
4. **If a real named testimonial has to ship**, the consent form must be
   stored in the matter folder, scanned, with the client's wet signature,
   and the PR description must state the matter ID and date of consent.
   Do not add it without those.
5. **Published aggregate numbers live in one place:** `src/lib/review-stats.ts`.
   When a number moves, update that file and the `verifiedOn` date — not
   the dozens of components that read it.
6. **Never use outcome / £ claims** attached to a named individual. "Up to"
   / "typical range" is allowed; "Granted in 9 weeks", "£8,400 compensation
   plus repairs" attached to a named person is not.

If you catch yourself writing a plausible-looking client quote without a
consent form reference, stop and tell the user what you were about to do
instead of doing it.
<!-- END:review-content-policy -->
