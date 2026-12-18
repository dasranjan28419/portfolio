# Agent Brief v2: Convert the Ranjan Das Portfolio to an Image-Led Minimal Structure

**Target site:** https://dasranjan28419.github.io/portfolio/ (static, GitHub Pages)
**Benchmark concepts:** `image-led-minimal-portfolio` skill (derived from thanhvtran.com)
**Primary audience:** Industry hiring.
**Goal:** Turn a CV-like single page into a short, image-first portfolio that leads with industry work. Keep the owner's own visual identity. Do not copy the benchmark's look, wording, photos or facts.

---

## 1. Owner decisions (locked)

| # | Decision |
|---|---|
| D1 | Audience is **industry hiring**. Industry work leads on Home and Projects. |
| D2 | Timeline includes **both employers and degrees**. |
| D3 | UC Merced timeline image is the **KECK poster** (`keck_graphical_abstract_poster_ranjan.webp`). |
| D4 | Missing photos and logos get **reserved slots**; the owner uploads them later. |
| D5 | The packaging machines become **one page**: "Oral Dose Packaging Machinery", with a section per machine. |
| D6 | **Keep** the campus mailing address (on Contact). **Keep** Photography and the Thoughts feature, in a **separate page** from the main flow. Hobbies and art live there too. |
| D7 | The **agent drafts** the personality lines, timeline sentences and About text **from the resume**, for the owner's approval. |

---

## 2. Ground rules

1. **Inspect before changing.** Find the repo (use the add-repo tool for `dasranjan28419/portfolio` if not attached), identify the stack, and match it. Add no framework or build step that is not already there.
2. **Keep the owner's visual style.** Existing colors, fonts, the Night toggle and the olive-blazer hero photo stay. Restructure and trim only.
3. **Never delete content.** Anything leaving the main flow moves to Resume, Beyond Work, or `_archive/`.
4. **No invented facts.** Draft only from the resume and the existing site. Mark anything uncertain `[CONFIRM]` in `DRAFTS_FOR_APPROVAL.md`. Do not put unapproved drafts on the live site.
5. **Reserved image slots (D4):** every place that will later hold a photo gets a slot in the data or template with an expected filename (see Section 9). A slot with no file **renders nothing public**: no "Image to be added" text, no gray box. Dropping the file into the expected path must activate the entry with no code edit.
6. **Work on a branch** and open a pull request; do not publish to the live branch without approval.

---

## 3. Target site map

| Page | Path (suggested) | In main menu? |
|---|---|---|
| Home | `/` | Yes |
| Projects | `/projects/` | Yes |
| Resume | `/resume/` | Yes |
| About | `/about/` | Yes |
| Contact | `/contact/` | Yes |
| Beyond Work (hobbies, art, photography, thoughts) | `/beyond/` | **No.** Linked from About and the footer, so the menu stays at five |
| Project pages | `/projects/<slug>/` | No |

**Global frame on every page:** skip link, small logo mark (links home) and the 5-item menu, page title, content, footer (LinkedIn, GitHub, email, "Beyond Work" link, copyright). Collapsed menu on small screens with the same five links. The Night/Day toggle stays in the header without becoming a sixth item.

---

## 4. Phased task list

### Phase A: Audit and backup
- [ ] A1. Clone repo, list files, identify the stack and where section content and image paths are defined.
- [ ] A2. Inventory every image under `images/`, `images/academic_projects/`, `images/industrial_projects_images/` and which section uses it.
- [ ] A3. Export current text of every section to `_archive/old-content.md`.
- [ ] A4. Inspect how the **Thoughts** feature is built (the current page says "Publishing is not configured yet"); report what it needs to work (see Section 10.5).
- [ ] A5. Try to read the owner's CV (Google Doc linked from the hero). If access fails, stop that sub-task and ask the owner for a PDF export; do not guess its contents.

### Phase B: Global frame
- [ ] B1. Shared header, footer, skip link as one reusable partial or template.
- [ ] B2. Five-item menu; logo links home.
- [ ] B3. Footer as in Section 3; remove the "Back to top" block.

### Phase C: Home page (Section 6)
- [ ] C1. Identity block and hero image.
- [ ] C2. Personality block (drafted from resume, pending approval).
- [ ] C3. Logo strip with reserved slots.
- [ ] C4. Five-entry timeline (employers and degrees).
- [ ] C5. Project preview tiles, exits to Projects and Resume.

### Phase D: Projects index (Section 7)
- [ ] D1. Heading and one friendly instruction line.
- [ ] D2. Filter row `All · Industry · Research · Teaching & Tools`, "All" default; Industry listed first.
- [ ] D3. Tiles show cover image, 2 to 4 word title, category only.

### Phase E: Project pages (Section 10.1)
- [ ] E1. One template, one page per Live project.
- [ ] E2. The packaging-machinery page has one section per machine.
- [ ] E3. Skills used, other-projects strip, previous/next on each page.

### Phase F: Resume, About, Contact, Beyond Work (Section 10)
- [ ] F1. Resume page with moved material.
- [ ] F2. About page (two paragraphs and one photo slot).
- [ ] F3. Contact page including the campus address.
- [ ] F4. Beyond Work page: hobbies, Art & Photography with slots, Thoughts.

### Phase G: Drafting from the resume (Section 8)
- [ ] G1. Produce `DRAFTS_FOR_APPROVAL.md`.

### Phase H: Cleanup and QA
- [ ] H1. Remove all "Image to be added" blocks and all phrases like "listed in the CV".
- [ ] H2. Replace anchor links and hero buttons with working page links.
- [ ] H3. Per-page title and meta description; share image for Home, Projects and each project.
- [ ] H4. Alt text on every image; optimize images (about 1000 px wide for display; keep originals).
- [ ] H5. Run the checklist in Section 11.

---

## 5. Content movement table

| Current block | Action |
|---|---|
| "View CV" hero button | Quiet link in footer and Resume; not in hero |
| Education tabs (Foundations, Industry, Ph.D., Research & education) with Skills/Achievements bullets | Delete the tab UI; content to Resume |
| Academic foundations (coursework) | Resume only |
| Peer review list | Resume only |
| Position of Responsibility | Resume only (one line on About if wanted) |
| Publications, conference papers, workshops, course reports | Resume page, plain list |
| Quote "Build carefully. Dream boldly." | One line on About |
| Basketball, nanosensor workshop, invited talk | Beyond Work (hobbies) with one-line mention on About |
| **Thoughts, ideas & reflections** | **Keep.** Moves to Beyond Work (Section 10.5) |
| **Photography section** | **Keep.** Moves to Beyond Work as Art & Photography with slots |
| **Campus mailing address** | **Keep** on Contact only |
| Campus images (Tezpur, IIT Bombay, UC Merced) | Use for the two degree entries only (Section 6.4); UC Merced entry uses the KECK poster |
| Text such as "listed in the CV" | Delete all instances |

---

## 6. Home page blueprint

### 6.1 Identity block
- Label line: `Mechanical engineer · Researcher · Educator` (existing).
- Name: **Ranjan Das**.
- Welcome: existing tagline "Grounded in mechanics. Open to possibility." plus the existing one-line summary.
- Hero image: `ranjan-home-room-v3.webp`, directly under the welcome.
- Keep the "Human (not a machine)" line visible.

### 6.2 Personality block
Three short "Strengths" and three short "Weaknesses" lines, one line each, with one running-joke item that appears in both lists. **Agent drafts 3 options per list from the resume** (Section 8); owner chooses.

### 6.3 Logo strip
Newest to oldest: UC Merced, Pidilite, Parle, IIT Bombay, Tezpur University. Square crops, one size. `parle.jpeg` and `pidilite.png` exist; the other three are **reserved slots** (`logos/ucmerced`, `logos/iitb`, `logos/tezpur`).

### 6.4 Timeline (newest first)
Every entry has six parts: date range, location, "Organization - Role", one wide image, one sentence, "Read More". Degree entries carry a small "Education" label; the rest are unlabeled employers.

| # | Dates | Type | Organization and role | Image | Read More |
|---|---|---|---|---|---|
| 1 | Jul 2022 - Present | Employer / PhD | UC Merced: PhD Candidate, Mechanical Engineering; Teaching Assistant and mentor | `keck_graphical_abstract_poster_ranjan.webp` | Projects (Research filter) |
| 2 | May 2019 - Jun 2022 | Employer | Pidilite Industries: Assistant Manager, Machine Design & Development | Reserved slot `timeline/pidilite` | Paint dispenser page, once images exist |
| 3 | Aug 2014 - Apr 2019 | Employer | Parle Global Technologies: Deputy Manager, New Product Design & Development | `images/industrial_projects_images/uns.png` | Oral Dose Packaging Machinery |
| 4 | 2012 - 2014 | Education | IIT Bombay: M.Tech, Materials, Manufacturing and Modelling (includes graduate research at NCAIR, Jul 2013 - Jun 2014) | `images/iit-bombay.png` | None |
| 5 | 2007 - 2011 | Education | Tezpur University: B.Tech, Mechanical Engineering | `images/tezpur-university.png` | None |

Notes for the agent:
- Locations are `[CONFIRM]` from the resume (the current site states none, except UC Merced, Merced CA).
- One-sentence descriptions come from the resume draft (Section 8) and the existing project text.
- The 2010 locomotive-workshop internship goes to Resume only.
- Entries 4 and 5 may be visually lighter than employer entries but must keep the same six-part order.

### 6.5 Project preview tiles (industry-first)
Order shown on Home (and on Projects):

1. Oral Dose Packaging Machinery (Industry), cover `uns.png` (owner may swap)
2. Cantilever Beam App (Teaching & Tools), cover `cant_beam_app.webp`
3. Ground Reaction Forces (Research), cover `graphical-abstract.png`
4. Delay-Induced Instability (Research), cover KECK poster abstract
5. Reserved tile: Modular Paint Dispensing Machine (Industry)
6. Reserved tile: Microreactor Setup (Industry)

Tiles 5 and 6 stay hidden until their images exist, so Home initially shows 4 tiles and grows to 6. Add "Projects Page" and "Resume" exit links below.

---

## 7. Projects: arrangement

Categories: **Industry**, **Research**, **Teaching & Tools** (Industry first, per D1).

### 7.1 Live now

| Order | Title | Category | Cover | Page text source |
|---|---|---|---|---|
| 1 | Oral Dose Packaging Machinery | Industry | `uns.png` | Merged page (see 7.2) |
| 2 | Cantilever Beam App | Teaching & Tools | `cant_beam_app.webp` | Existing bullets; keep the live "Open beam app" link |
| 3 | Ground Reaction Forces | Research | `graphical-abstract.png` | Existing bullets |
| 4 | Delay-Induced Instability | Research | KECK poster abstract | Existing bullets |

### 7.2 Merged page: Oral Dose Packaging Machinery
One project page, one section per machine, each with its own image and a short paragraph. Sections in this order (strongest outcome first):

1. Unscrambler 200 bpm: `uns.png`. Text exists (200 bottles per minute, 20% weight reduction, modularity).
2. Inverted AirJet Cleaner: `aj.png`. Text exists (120 bottles per minute, varied bottle shapes, inverted cleaning).
3. 8-Station Indexing Platform: `monoblock.png`. Text `[CONFIRM]`/draft from resume.
4. Count Verification Machine: `pcvm.png`. Text `[CONFIRM]`/draft from resume.
5. Inline Capper: `incapp.png`. Text `[CONFIRM]`/draft from resume.

`[CONFIRM]` with the owner that all five were Parle work (the site labels the count-verification machine as Parle; the capper and platform carry no employer label).
Skills used: 4 items taken from the resume (e.g., machine design, mechanism design, sheet-metal and modular structures, automation).

### 7.3 Parked (no image yet; hidden, with reserved slots)
Industry (activate first, since the audience is industry hiring):
- Modular Paint Dispensing Machine
- Microreactor Setup for Continuous Inline Glue Production
- 3-Axis SCARA Robot Integration
- Dosa Making Machine (food-processing machine)

Research and Teaching & Tools:
- Simulating Human Gait (RL)
- Interpretability Matrix for Parkinson's Disease
- Virtual Teaching Assistant (AE-171)
- AI Learning Companion (no text exists; needs content too)

Store existing text for each in `_archive/parked-projects.md` and give each a slot named in Section 9. The agent must make adding an image the only step needed to publish a parked project.

### 7.4 Previous/next order
Follow the Projects page order with "All" selected: live projects in 7.1 order, then each parked project as it goes live.

---

## 8. Drafting task: agent writes from the resume (D7)

Deliver `DRAFTS_FOR_APPROVAL.md` (not published). Source only the owner's CV (Google Doc) and the existing site. If the CV cannot be read, ask the owner for a PDF export and stop this task until then.

Draft the following, labeling every sentence with its source (CV section or existing site line):

1. **Personality block:** 3 options each for Strengths and Weaknesses (three lines per option set), one running-joke item per set. Strengths may use resume facts (e.g., 200 bpm unscrambler, gait models, teaching tools). Weaknesses and humor cannot come from a resume, so offer light, clearly optional options and mark them `[OWNER TO CONFIRM]`.
2. **Timeline sentences:** one sentence for each of the five entries, plus locations from the resume.
3. **Packaging machinery:** one short paragraph per machine for items 3 to 5 in 7.2 (goal, role, constraint, what was done), using only facts in the CV.
4. **Parked industry projects:** one short paragraph each for the paint dispenser, microreactor, SCARA integration and dosa machine, ready to publish once images arrive.
5. **About text:**
   - Paragraph 2 (present focus) from the resume.
   - Paragraph 1 (origin and spark): the resume cannot supply an anecdote. Offer a short template with 3 questions for the owner to answer (e.g., earliest memory of taking something apart) instead of inventing one.
6. **Skills used** (4 each) for each live and parked project.
7. **Resume page copy:** the CV link plus the moved lists, cleaned for consistency (flag the "Barshilia"/"Barshilla" spelling and the 2025 vs IMECE 2024 date mismatch for the owner).

Rules: no new employers, numbers, awards or claims; no superlatives; one idea per sentence; first person, relaxed voice.

---

## 9. Reserved image slots (manifest)

The agent creates `IMAGE_SLOTS.md` and the matching data fields, listing for each slot: purpose, expected filename and path, recommended shape, alt-text prompt, and the page it activates.

| Slot | Purpose | Shape | Activates |
|---|---|---|---|
| `logos/ucmerced`, `logos/iitb`, `logos/tezpur` | Logo strip | Square | Home logo strip |
| `timeline/pidilite` | Pidilite timeline image | Wide | Home timeline entry 2 |
| `about/working-photo` | Owner at work (lab, workshop or teaching) | Landscape | About |
| `projects/paint-dispenser-cover`, `.../microreactor-cover`, `.../scara-cover`, `.../dosa-cover` | Parked Industry tiles and pages | Tile ratio plus gallery | Projects, Home tiles 5 and 6 |
| `projects/gait-rl-cover`, `.../parkinsons-cover`, `.../vta-cover`, `.../ai-companion-cover` | Parked Research / Teaching tiles | Tile ratio | Projects |
| `beyond/photo-01` ... `photo-12` | Art & Photography gallery | Free | Beyond Work |

Behavior: if the file exists, the entry or tile appears; if not, nothing appears publicly. Provide a short "How to add a photo" note in the repo README (filename, folder, size).

---

## 10. Page blueprints

### 10.1 Project page
```
[Frame header]
[H2: Project name]
[Lead image]
[One paragraph: goal, my role, constraint, what I did]
[Section per phase or machine: heading, image, one paragraph]
[Gallery: 3 to 8 images; captions only on process or before/after images]
[Skills used: 4 items]
[Other projects: 4 cover tiles + "All Projects"]
[Previous item · Next item]
[Footer]
```
- Live-demo projects (Cantilever Beam App) put the "Open app" link directly under the lead image.
- Research pages use the graphical abstract as the lead image and name the venue inside the paragraph.

### 10.2 About
Two short paragraphs (origin, present), one working-photo slot with a one-line italic caption, the quote line, one-line hobbies mention, links to Resume and Beyond Work.

### 10.3 Resume
Title, "Download CV" link, then Education, Experience dates, Awards, Publications (journal, conference, workshop, course reports), Peer review, Coursework as plain lists. This is the only place the long lists live.

### 10.4 Contact
Existing "Let's connect" line, email, LinkedIn, GitHub, and the **campus mailing address** (D6), kept as its own small block.

### 10.5 Beyond Work (separate page, linked from About and footer)
Sections, each short and image-led:
1. **Hobbies:** basketball (Best Player award, Tezpur 2009) and any others from the CV.
2. **Art & Photography:** gallery grid using the `beyond/photo-NN` slots plus the existing mountain photo (`screenshot-2026-04-01-at-2.24.38-pm.webp`); the heading and one line ("Capturing moments and stories through my lens") stay. Photos with no file render nothing.
3. **Thoughts:** keep the existing date-based "Revisit a date" browsing. It currently says "Publishing is not configured yet." The agent must (a) report how entries are stored and what is needed to publish, (b) propose the simplest way for the owner to add a thought (for example, one small markdown or JSON file per entry in the repo, rendered by the page), and (c) hide the "No thoughts this week" empty state until at least one entry exists. Do not add a server, database or paid service without asking.

---

## 11. Acceptance checklist

**Structure**
- [ ] Five menu items; Beyond Work reachable from About and footer only
- [ ] Footer: social links, email, Beyond Work link, copyright
- [ ] No page ends without a next action

**Home**
- [ ] Label, name, welcome, hero image
- [ ] Personality block (approved text)
- [ ] Logo strip with slots
- [ ] Five timeline entries in the six-part pattern, newest first, degrees labeled "Education"
- [ ] Industry-first project tiles, exits to Projects and Resume
- [ ] Short scroll length on mobile

**Projects**
- [ ] Filter with Industry listed first, "All" default
- [ ] Tiles show only image, title, category
- [ ] No placeholder text or boxes anywhere public
- [ ] Packaging machinery page has five machine sections
- [ ] Adding an image to a slot activates its entry with no code edit
- [ ] Previous/next works end to end

**Quality**
- [ ] No sentence references "the CV"
- [ ] No claims beyond the CV and existing site
- [ ] Alt text on every image
- [ ] Consistent crops: logos square, timeline images wide, tiles one ratio
- [ ] Works at phone width
- [ ] All links verified (Beam app, CV, LinkedIn, GitHub, internal)
- [ ] Per-page titles and meta descriptions

---

## 12. Final report the agent must return

1. Stack found and files changed.
2. Page list with paths.
3. `DRAFTS_FOR_APPROVAL.md` summary and every `[CONFIRM]` still open.
4. `IMAGE_SLOTS.md` with the filenames the owner needs to supply.
5. Thoughts feature: how it works now, what is needed, what was implemented.
6. Anything moved or removed and where it lives now.
7. Link and responsive checks performed.

---

## 13. Remaining questions for the owner

| # | Question | Default |
|---|---|---|
| R1 | Is the CV Google Doc shared so the agent can read it? If not, can you export a PDF? | Agent asks for a PDF |
| R2 | Were all five packaging machines Parle work? | Assume Parle, flag `[CONFIRM]` |
| R3 | How do you want to add thoughts: a file per entry in the repo, or something else? | One file per entry |
| R4 | Should the Beyond Work link also appear on the Home page below the timeline, or only footer and About? | Footer and About only |
| R5 | Cover image for the packaging page: unscrambler, or another machine? | Unscrambler |
