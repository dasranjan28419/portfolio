# Implementation and verification

## Scope and stack

Created a separate checkout at `portfolio-v2` on `feat/image-led-v2`, based on the attached `dasranjan28419/portfolio` checkout. The existing `My_webpage` and `portfolio-publish` site files were left unchanged. Plain HTML, CSS, and JavaScript remain the runtime stack; no dependency install or framework was introduced. Python standard-library helpers support optional frame maintenance, Thoughts authoring, and deployment packaging.

The matte-blue Day/Night palette, system body fonts, Georgia headings, and existing olive-blazer hero portrait are retained. Global header/footer templates are in `templates/`, with rendered static copies in every page. Shared behavior/styles are in `assets/`.

## Page paths

- `/`: identity, hero, logo strip, five-entry employer/degree timeline, four initial industry-first project previews, Projects and Resume exits.
- `/projects/`: All, Industry, Research, Teaching & Tools filters; query-string and Back/Forward support.
- `/projects/oral-dose-packaging/`: all five machines in the brief's order; owner confirmed all five were Parle work.
- `/projects/cantilever-beam-app/`, `/projects/ground-reaction-forces/`, `/projects/delay-induced-instability/`.
- `/resume/`, `/about/`, `/contact/`.
- `/beyond/`: hobbies, photography, and Thoughts.
- Parked routes: `/projects/paint-dispenser/`, `/projects/microreactor/`, `/projects/scara/`, `/projects/dosa/`, `/projects/gait-rl/`, `/projects/parkinsons/`, `/projects/vta/`, `/projects/ai-companion/`. They render no project content until their cover exists. A direct visit before activation offers a Projects link.

## Content preservation and approval

Every original section's text is saved in `_archive/old-content.md`. Original HTML, scripts, styles, site configuration, and empty Thoughts data are in `_archive/original-site/`. All original image files are retained. `_archive/IMAGE_INVENTORY.md` documents original dimensions and prior usage; larger files have optimized derivatives under `images/display/`. Parked text is also saved in `_archive/parked-projects.md`.

Long education, coursework, publications, awards, peer-review, professional-service, and community-service content is on Resume or in the archive. Hobbies, photography, invited-talk/nanosensor mentions, and Thoughts are on Beyond Work. The campus address remains on Contact. The old tab UI, modal project browser, back-to-top footer, and public placeholders are absent from the new flow.

The current Google Doc export succeeded and is saved in `_archive/cv-source.txt`. It contains newer 2026 teaching and publication details than the local PDF. Resume uses the current Doc; older wording/statuses remain archived. The CV export and live Beam app each returned HTTP 200. The GitHub profile returned HTTP 200. LinkedIn returned HTTP 999, an automated-access restriction; its existing owner-supplied URL is preserved, but profile reachability could not be verified automatically. Email URLs were checked structurally; no messages were sent.

Pending approval is fully listed in `DRAFTS_FOR_APPROVAL.md`:

- Personality option sets, new About text, new timeline prose, and skill selections.
- Real origin anecdote: a template and three questions are provided.
- Jul 2022 teaching versus Aug 2022 Ph.D. start; continued use of the owner-approved candidacy label.
- Barshilia/Barshilla spelling (new Doc consistently uses Barshilia).
- GRF citation's 2025 author year versus IMECE 2024 venue.
- New publication statuses from the current Doc.
- Technical copy/skills absent for title-only machinery, SCARA, Dosa, and AI Companion; glue-specific microreactor context.

No personality drafts or invented anecdotes are rendered. About and timeline currently reuse existing site wording. Three machinery sections deliberately contain title/image/employer only because technical descriptions are unsupported. Most individual research/app projects have one supplied lead image; a 3–8-image gallery cannot be supplied without additional images. The merged machinery page has all five available machine images. With only four initially live projects, each detail page can offer three other-project tiles; this grows to four when another cover is supplied.

## Image slots

`IMAGE_SLOTS.md` specifies 25 exact WebP paths: three logos, a Pidilite timeline photo, a working photo, eight project covers, and twelve gallery images. Missing slots produce no public boxes, labels, or broken images. Detached image probes may return expected 404 responses for absent slots. Adding the cover alone activates the corresponding tile, detail content, and previous/next order; paint and microreactor also join Home.

## Thoughts

The previous script reads `thoughts.json` (currently `[]`), optionally caches it, and limits browsing to seven days. Its POST form only enables when `site-config.json` provides a nonempty HTTPS `thoughtsEndpoint`; the endpoint is currently empty. Publishing through that UI would therefore require a configured external endpoint and associated authentication/repository-writing infrastructure.

The new implementation needs no endpoint. `tools/add_thought.py` creates a public JSON entry and updates `thoughts/index.json`. The owner commits these files using the normal website workflow. Date browsing, Newer, Older, and All dates work across the archive. With zero valid entries, the entire Thoughts section remains hidden. Literal text rendering prevents entry text from becoming HTML. No private browser journal data is accessed or migrated.

## Checks performed

- Browser checks passed for ten live routes at 390×844, 768×1024, and 1440×1000: 30 route/viewport combinations.
- Five menu links on every page; mobile menu opens and closes with Escape.
- Day/Night switching, accessible pressed labels, and persisted preference.
- Correct project filter counts and query-string Research landing.
- Previous/next traverses the four projects in order and wraps correctly.
- Five machine sections, five timeline entries, timeline-before-previews order.
- No horizontal overflow, missing alt attributes, broken visible images, visible placeholders, or runtime exceptions.
- Temporarily adding a paint cover activated its Home tile and project content; the fixture was removed afterward.
- A temporary thought tested date selection and safe literal rendering of `<script>` text; the fixture was removed and the empty index restored.
- All local href/src targets exist across all 18 pages; IDs are unique.
- JavaScript syntax and Git whitespace checks passed.
- Home day/night and Projects screenshots saved in `review/`; desktop/mobile Home screenshots were visually inspected.
- Runtime-only ZIP packaging verified to exclude drafts, `_archive/`, tools, templates, review screenshots, and Git metadata.

Nothing has been merged or deployed. Draft approval and missing images remain owner inputs, as required by the brief.
