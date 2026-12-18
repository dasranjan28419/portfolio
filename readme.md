# Ranjan Das — image-led portfolio v2

A separate, reviewable static portfolio based on `AGENT_BRIEF_v2.md`. No framework, dependencies, build step, server backend, or paid service is required for hosting. Local branch: `feat/image-led-v2`.

## Preview

From this directory run `python3 -m http.server 8012 --bind 127.0.0.1`, then visit http://localhost:8012/. Use an HTTP preview because filters, reserved images, and Thoughts load JSON. A direct file URL does not provide these browser features.

## Pages

- `/`: Home, logo strip, five-entry timeline, industry-first project previews.
- `/projects/`: All / Industry / Research / Teaching & Tools filters.
- `/projects/oral-dose-packaging/`: five Parle machine sections.
- `/projects/cantilever-beam-app/`, `/projects/ground-reaction-forces/`, `/projects/delay-induced-instability/`.
- `/resume/`, `/about/`, `/contact/`.
- `/beyond/`: hobbies, art/photography, dated public Thoughts. Linked from About/footer.
- Eight parked project routes are pre-created and hidden until their cover image exists.

## How to add a photo

See `IMAGE_SLOTS.md` for exact filenames. Export a WebP around 1100 px wide, place it at the matching `images/slots/.../*.webp` path, then refresh. No code edit is needed. Missing files produce no public boxes or labels. Project covers use 16:10 frames; originals are preserved and existing large files have display derivatives in `images/display/`.

The eight parked entries and their supported existing text are in `assets/projects.json`; adding a cover activates the tile, project page, and previous/next navigation. The paint-dispenser and microreactor covers also activate Home previews. Title-only projects remain title-only until factual content is supplied. Update the existing alt description when a particular photo needs more specific text.

## Add a Thought

Run `python3 tools/add_thought.py --date 2026-12-17 --text 'Your thought here.'` from this directory. This creates one small JSON file and updates the filename index; commit both files with your normal website edits. For multiline text, use `--file path/to/note.txt` instead. No passphrase, backend, account, database, or API service is needed. Entries are public files; the tool does not publish or push anything.

The page preserves Revisit a date, Newer, and Older and adds All dates. It shows no Thoughts section until a valid entry exists. All entry text renders as literal text. Existing browser-private journals are neither read nor migrated.

## Source and review

- `DRAFTS_FOR_APPROVAL.md`: unpublished editorial drafts and unresolved facts. Personality content is deliberately withheld from HTML. About currently reuses existing approved site wording.
- `_archive/cv-source.txt`: current Google Doc export, read December 17, 2026.
- `_archive/original-site/`, `_archive/old-content.md`, `_archive/parked-projects.md`: preserved source/content.
- `_archive/IMAGE_INVENTORY.md`: all original image paths and prior usage.
- `QA_REPORT.md`: validation and limitations.

Shared header/footer sources are in `templates/`; after editing them, run `python3 tools/sync_frame.py` to update the static copies. This optional maintenance step requires only Python’s standard library. Shared global behavior and styles are in `assets/site.js` and `assets/site.css`. All pages carry the same accessible header/footer markup, five main links, and Day/Night control. Static page content remains readable without JavaScript; dynamic slots, filter enhancements, Thoughts, and previous/next require JavaScript. The initial four project tiles are included in the HTML.

## Deployment

This folder is a separate checkout of `dasranjan28419/portfolio` on a feature branch. Review before merging; nothing here changes the existing live checkout. Keep approval files, `_archive/`, and `tools/` out of any deployed site artifact. `python3 tools/package_site.py` creates a runtime-only ZIP in `/tmp/portfolio-v2-site.zip` without changing or publishing the site. This is a packaging helper, not a required build step. The ZIP can also be extracted and served by any static host.
