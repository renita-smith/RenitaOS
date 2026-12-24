# RenitaOS — Palette & Interaction Conventions (canonical)

*Single source of truth for **color** and **system-wide interaction conventions** across every RenitaOS screen. Any screen — Capture, Triage, profiles, Home, Weekly Review — draws from this doc. When a screen's mock or code disagrees with this doc, this doc wins. Update here first, then propagate.*

---

## Base tokens

- **Text (olive):** `#2A3408`
- **Sage fill:** `#E7ECD6`
- **Deeper sage (open/active/hover state):** `#DBE2C1`
- **Monochrome olive icon:** `#3A4410`
- **Canvas / page background:** reuse Capture's existing background — do not invent a new one.
- **Radius:** `12px` cards, `4px` small controls.
- **Shape:** borderless soft rectangles.

---

## Domain colors

The six Domain colors are the **only full-saturation color in the app.** They are the app's one wayfinding color system — used as full-tile fills (e.g. tasks-by-domain bins) and anywhere a Domain needs to be identified at a glance. All six share the same dusty, muted, warm-leaning register so they cohere with the sage base; hues stay spread so the six remain distinguishable.

Text on a colored tile uses its **paired dark hex**, never black or gray.

| Domain | Identity | Fill | Text |
|--------|----------|--------|--------|
| RCBS  | green      | `#D6DDBE` | `#46552A` |
| RWS   | wheat      | `#EBDFC0` | `#6C5316` |
| SM    | terracotta | `#E8CDBE` | `#7C4A2E` |
| MTS   | pink       | `#EDD0D4` | `#7E4351` |
| EPLC  | slate      | `#D3D9D8` | `#465657` |
| PEEPS | mauve      | `#E0D7D3` | `#665049` |
| No domain | neutral | `#EEEEE7` | `#6A6A61` |

Notes on assignment: SM and EPLC both carry a "red and blue" identity; the pair was split — SM took the red (terracotta), EPLC the blue (slate) — so they stay distinguishable. EPLC's slate is warmed toward blue-grey to sit in the family; if strict blue identity ever matters more than cohesion, that is the one tile to revisit.

---

## Type colors

Type color is **ambient, not wayfinding** — it identifies far less than the Domain system does, because Types are already named and iconed. Rules:

- Type color appears **only** as the thin **left-edge stripe** on note cards (the restrained Capture treatment). Never a dot, never a filled chip.
- Type edges are drawn from the **same earth-tone family** as the Domain palette — muted, dusty, warm-leaning.
- **Do not** create a loud, maximally-distinct color for all ~13 Types. The name + icon identify the Type; the edge is a whisper. Related Types may share close tones.
- Every Type edge stays **quieter and more desaturated than the Domain tiles.** A Type edge must never compete with a Domain color or with the sage.
- Retire any bright/jewel-tone Type colors (e.g. an indigo Reflection edge) — re-tint into this family.

---

## Usage rules (system-wide)

- Color encodes **Domain**, first and loudest. Everything else is olive text on sage fills.
- Note-Type bins are uniform sage with a monochrome olive icon — **no colored dots.**
- On cards, only the Domain chip carries color; Type, People, and Tag chips stay olive-on-sage.
- The Domain tiles are the single most-saturated element on any screen. If something else is competing with them for attention, it's wrong.

---

## Typography & casing conventions

House style is **sentence case** everywhere by default (headings, labels, buttons,
messages) — e.g. "One bin at a time."

Intentional exceptions — do NOT "correct" these on consistency passes:
- **Dashboard-level screen titles are ALL-CAPS serif** — the `<h1>` naming the screen itself (TODAY, WEEKLY REVIEW, and INBOX before it) is a standard, not a one-off: it's how a *dashboard* (a screen that queries/derives a view, not a single record) reads as a place rather than a sentence. **Record profile titles stay natural case** — a Note/Task/Project/etc.'s title mirrors the record's own text and must never be forced to caps.
- The **"No Type"** bin label uses Title Case — it's a proper bin name, not a typo.
- The **"Sort"** pill (top-right, Triage) uses Title Case intentionally.

Serif vs. sans split:
- **Serif** is the app's "voice" — reflective/human messaging (subtitles, inbox-zero and
  bin-clear messages).
- **Sans-serif** is for UI data you scan rather than read — ALL numeric counts (per-bin
  counts, total counts, the nav inbox pill number, the "· N" beside an open bin header).
- Rule of thumb: prose is serif, data is sans.

---

## Adoption status (per screen)

- **Triage** — built to this palette from the start.
- **Capture** — ⚠️ **pending a color pass.** Capture predates this palette and currently uses off-family Type-edge colors (e.g. an indigo Reflection edge) and possibly older Domain tints. It needs to be re-tinted to match this doc. Because Capture is **live and accumulating real data daily**, treat this as a careful, non-urgent pass — bundle it with the other pending Capture polish (the dream-divider fix), and verify the live page after, don't destabilize it. Colors only; no behavior change.
- **Home** — built to this palette (Addendum 8).
- **Weekly Review** — ✅ **shipped to this palette** (Addendum 4). The standalone's `#f5f4f0`/Montserrat/purple-bar/act-tint/jewel-tone palette is fully retired; the screen is olive-on-cream with Domain tiles as the only saturated color, same as every other screen.

---

# Interaction conventions (system-wide)

These govern **every screen**, especially the entity profiles. They are not per-screen decisions.

## Cards everywhere

Tasks, Projects, Notes, and every other record render as **cards** — the same card vocabulary established on Capture and Triage. Not table rows, not bare list items.

## Pills — two types, one rule

> ⚠️ **Refined by the Profile-Phase addendum:** dates are **no longer value pills** — they live in the meta grid; value pills are Type / Status / Priority only. And on the **Task** profile the Domain pill is **navigate-only** (its domain is a read-only rollup through the project).

> ⚠️ **Further refined by Addendum 2 (Framed Layout):** on profiles, relation + value pills are presented in the **rail's Properties section** as a vertical list, not a header pill row. Pill *behavior* is unchanged; only placement moves.

Every pill is tappable. What a tap does depends on which of exactly two types it is.

**1. Relation pills → navigate + edit.** (Domain, Project, People, Tags, Collections, Resources.)
- The pill splits into two hit areas.
- **Tapping the label navigates** to that record's profile.
- **Tapping the trailing caret/chevron opens the picker** to change, add, or remove the relation.
- Discoverable, identical on desktop and mobile, no hidden gestures. (Long-press was rejected: undiscoverable, and desktop-hostile.)
- Only the **Domain** pill carries color (its domain's earth tone). All other relation pills are olive-on-sage.

**2. Value pills → edit only.** (Status, Priority, Type, dates.)
- No destination exists, so **the whole pill opens its picker.**
- Priority displays as stars rather than a color; color stays reserved for Domain.

There is no third type. Every pill in the app is one of these two.

## Breadcrumb + back

> ⚠️ **Superseded — see "Breadcrumb / ID line" in the Profile-Phase addendum (end of doc).** Profiles now *lead* with the record's Unique ID handle; hierarchical records append the path starting at the domain name (no "Domains" root). Browser-back history behavior below is unchanged.

Every **profile screen** carries a breadcrumb.

- **The breadcrumb shows hierarchy**, not history — *where am I in the structure* (e.g. `Domains › MTS › dWell Encounter`). It always renders, survives refresh, and never surprises on a deep link.
- **The browser back button handles history** — "the way back." Hash routing gives this for free, and it correctly handles deep links, refreshes, and loops (Domain → Project → Task → tap Domain pill → back).
- The two together cover both questions. Do **not** build a history-trail breadcrumb: an in-memory trail is wiped by refresh, has no answer for deep links, and renders loops as trails rather than paths.

## Tabbed relation-lists (profiles with many lists)

> ⚠️ **Refined by the Profile-Phase addendum:** load is **hybrid** (eager per-tab count *queries*, lazy list hydration) — counts do **not** come from rollup lengths; **zero-count tabs are clickable** to an empty state (not disabled); shipped rows are **dense bordered rows**, not full cards; the **Notes tab groups by Type**.

When a profile has **several parallel relation-lists** (Tag, Collection, People profiles), show them as a **segmented tab row**, one list at a time — never five lists stacked into a wall.

- **One tab per relation category**, each showing its **own count** (e.g. `Notes 12 · Projects 3 · People 5`). Counts come from the relation-list lengths (Notes from the `Total Notes` rollup).
- **Active tab** uses the standard active-state: filled deeper sage (`#DBE2C1`) + 1px olive keyline — same as Triage bins and the nav rail.
- **Empty tabs are shown greyed with a `0`**, never hidden. A tab row that changes length per record is disorienting; a stable set reads as structure. Selecting an empty tab shows a quiet empty state.
- **Default tab** = the highest-volume / primary relation (Notes for Tag and Collection profiles).
- **The list below is cards** — full Capture/Triage cards, each carrying its own pills (Type, Domain color, other tags, etc.). Not stripped-down list rows.
- **Mobile:** tabs **wrap** to multiple rows (not horizontal-scroll, which hides options off-screen).

This one component serves **Tag, Collection, and People profiles** — all three are "header + several relation-lists." Tabs per screen:
- Tag → Notes, Projects, People, Collections, Resources
- Collection → Notes, People, Tags, Projects, Resources
- People → Notes, Tasks, Projects, Collections, Tags

## Domain profile — hybrid (work spine + reference shelf)

> ⚠️ **Situated by Addendum 2 (Framed Layout):** this work-spine + reference-shelf body renders inside the **main column** of the framed three-zone shell; it is otherwise unchanged.

Domain profile is **not** pure tabs, because a Domain is a *container with internal hierarchy* (Projects contain Tasks), unlike a Tag (a cross-cutting label over unrelated records). Its structure must stay visible.

**Work spine — always visible in the main body:**
- **Projects grouped by Status**, each a **card summarizing its tasks** (e.g. "5 / 8 done"), tapping through to Project profile.
  - **In Progress** and **Not Started**: expanded, at top (the live work).
  - **Paused** and **Done**: **collapsed by default** as headers with counts (`Paused (2)`, `Done (7)`), expand on tap. Paused above Done (more likely to resume).
- **Direct Tasks** section below the projects — tasks where Domain = this **AND Projects is empty** (orphan tasks). Prevents the double-count (tasks inside projects are already summarized on the project cards).
  - ⚠️ **Corrected by the Profile-Phase addendum:** this filter is **void** — a task's domain is a rollup *through* its project, so a projectless task has no domain rollup and can never match "Domain = this AND Projects empty." **Loose tasks for a domain = the contents of that domain's catch-all `Inbox/Admin` project** (page IDs in Backend §4). Query domain → its projects → their tasks, never a task-level domain-rollup filter.

**Reference shelf — tabbed section below a divider:**
- Notes, Resources, Routines, Sessions — these *are* parallel and unrelated, so the tabbed pattern fits. Default tab = Notes. Sessions greyed/deferred.
- Uses the standard tabbed relation-list component above.

The domain's **color chip** shows beside the title (this is the one screen that *is* a domain).

Mobile: everything stacks in one column — projects, direct tasks, then the tabbed shelf.

## Status-collapse convention (system-wide)

Wherever records are grouped by Status (Domain profile's projects, Project profile's tasks):
- **Active statuses expanded** (In Progress, Not Started).
- **Finished / dormant statuses collapsed by default** with a count header, expanding on tap (Done everywhere; Paused on Domain profile's projects).
- Show the *live* state; keep the finished/parked work one tap away.

## Today / This Week / This Month (dashboard)

> ⚠️ **Superseded by Addendum 3 (Today dashboard as-built, July 27 2026).** The section below is the pre-build design; it shipped differently in several ways — a hybrid single screen (not three tabs), a first-class **Tomorrow** horizon, **drag/picker** slotting that writes a single `Time Slot` value (not additive tap-to-assign), a **Bank** column (not "Unassigned"), a **domain filter**, a **right-rail glance column** (agenda + week events + domain load), and **week-to-date** comparison. See Addendum 3 for what's actually live.

One screen, **three screen-level tabs** (Today / This Week / This Month). This is the *seeking* dashboard (vs. Home, which is *noticing*). Not a profile — it queries several sets and derives others.

**"Today" tab — running order:**
1. **Calendar** — filtered to the period.
2. **Plan of Action board** — the interactive core (below).
3. **Tasks panel** — the single place for all non-board tasks (below).
4. **Projects** — In Progress + Paused expanded (cards, status pill on each); **Completed collapsed** as `Completed (N)`, expanding on tap, **scoped to completed today**. (Status-collapse convention.)
5. **Notes** — notes with Date = today.
6. **Tags** — *derived*: tags on today's notes.
7. **People** — *derived*: people on today's notes/tasks/resources.

**Plan of Action board:**
- **Four columns:** Unassigned · Early Morning · Early Evening · Late Evening.
- Holds tasks where **`Do Date` = today OR `Due Date` = today** (plus overdue). A dated-but-unslotted task lands in **Unassigned** by default so it's always visible to assign.
- **Today / Tomorrow toggle** (top-right): flips the same four-column layout to tomorrow, so planning ahead is identical to planning today.
- **Tap-to-assign** (not drag) — tap a task, pick its slot(s) from a menu. `Time Slot` is multi-select, so a task can sit in **multiple** columns; the tap-menu adds rather than replaces.

**Tasks panel** (renamed from "Upcoming" — consolidated so there's one place to look):
- Sub-tabs: **Tomorrow · This Week · Completed.**
- **Default sub-tab = Tomorrow.**
- **This Week = the calendar week, Sunday through Saturday** (a fixed boundary, not a rolling 7 days — avoids tasks silently changing buckets each day). Week starts **Sunday**, matching the Weekly Review.
- Completed lives here as a sub-tab, not a separate section.

**This Week / This Month tabs — same pattern as Today, one zoom out. No Plan of Action board** (time-slot planning is daily only).

Running order for both: **Calendar → Tasks panel → Projects → Notes → Tags → People**, all scoped to the period, shown **together (not grouped by day)**.

- **This Week** — scope Sun–Sat. Tasks panel sub-tabs: **This Week · Next Week · Completed (This Week)**. Default = This Week. Period-to-period ("week to week") navigation.
- **This Month** — scope calendar month. Tasks panel sub-tabs: **This Month · Next Month · Completed (This Month)**. Default = This Month. Month-to-month navigation.
- Projects: In Progress + Paused expanded, **Completed collapsed** (`Completed (N)`), scoped to the period (completed this week / this month). Cards with status pill. (Status-collapse convention.) Notes/Tags/People derived and scoped to the period.
- Borrow period-navigation logic from the old Weekly Review dashboard.

The three screen-tabs form a consistent ladder — identical running order and card vocabulary; only the scope and the look-ahead sub-tab label change. Only **Today** carries the board.

**Mobile:** the four-column board becomes **stacked sections** (Unassigned, then each slot as a vertical list), tap-to-assign unchanged. All other sections stack in one column.

**Build note:** Today is the **heaviest screen in the phase** (3 queries + 2 derivations + Time Slot writes). Build it **after** the entity profiles, so the cards and drill-downs it composes already exist.

## Desktop navigation

> ⚠️ **Superseded by Addendum 2 (Framed Layout & Rail).** Rail set is now Home · Today · Inbox · Explore · Search (Domains dropped; Capture is a persistent affordance, not a tab), and the rail sits inside the framed cream panel.

On desktop, the shell provides a **persistent left navigation rail** (Home, Capture, Triage with its inbox count, Today, Domains, Search). It collapses to the existing top/bottom bar on mobile. Every screen — profiles included — renders inside this frame.

## Profile layout grammar

> ⚠️ **Superseded by Addendum 2 (Framed Layout).** The stacked hero → pill-row → meta-grid → body layout is replaced by the framed three-zone shell (nav rail · main column · properties rail; right-rail order Progress → Dates → Properties). The completion checkbox and body-content notes below carry over.

- **Title as hero**, in the editorial serif voice. Where a record has a completion action, a **checkbox sits to the left of the title**, aligned to its first line — matching the checkbox position on Triage cards.
- **Pill row** beneath it: relation pills first, then a divider, then value pills.
- **Two-column meta grid**: **editable dates on the left** (Due Date, Do Date, Completed), **read-only system timestamps on the right** (Created, Last Edited — muted, never editable).
- **Body last**, as rich content.
- Mobile: rail → top bar, pills wrap, meta grid → single column. Nothing structural changes.

## Completion (tasks)

There is **no separate Done checkbox field** in Notion. The hero checkbox *is* the Status control.

- **Checking it writes two things silently:** `Status = Done` **and** `Completed = today`. No dialog, no prompt, nothing blocks the tap.
- **Unchecking reverses both:** Status returns to Not Started, `Completed` is cleared.
- The checkbox and the Status value pill are **two views of one field** and must stay in sync — checking the box flips the Status pill to `Done` in place.
- **`Completed` is editable, not a timestamp.** It is user data, unlike `Created` / `Last Edited`. It lives in the meta grid's editable left column with a date picker, so a catch-up day (marking something done that finished days ago) just means tapping the date and correcting it.
- **On completion, the `Completed` pill briefly highlights** — a quiet nudge showing where the date landed, never a prompt. Ignoring it is the normal path.
- Completed state renders quietly: subtle strikethrough or muted title tone. No celebration.

---

# Addendum — Profile Phase conventions (July 2026)

*Added after the entity-profile build (Note, Task, and the tabbed trio Tag / Collection / People). Where this addendum conflicts with a section above, **the addendum wins** — the affected sections carry inline ⚠️ flags. Fold these into the body text on the next full edit.*

## Unique ID handles (reference system)

Every referenceable database carries a Notion **Unique ID** property. The ID is the app's canonical **reference handle** — the thing you jot in a notebook, search, or link to (`notion.so/{PREFIX}-{n}` resolves to the record). It is separate from the display title, which is now free to just be readable.

- Prefixes — one per database, distinct, uppercase: **NOTE, TASK, PROJ, DMN, RESC, COL, TAG, PSN.**
- Read the ID from Notion's `unique_id` property and format `{prefix}-{number}`. **Read the prefix from the property — never hardcode it.**
- **Render verbatim with a plain ASCII hyphen (U+002D)** — never an en/em-dash. The displayed string must be copy-paste identical to Notion's, or the `notion.so/` link and ID search break. Muted monospace.

## Breadcrumb / ID line (supersedes "Breadcrumb + back")

The top-of-profile line **leads with the record's ID handle**, and appends the structural path only where real hierarchy exists:

- **Flat records** (Note, Tag, Collection, Person, Resource, Domain): ID handle only, no path — e.g. `NOTE-247`.
- **Hierarchical records** (Task, Project): ID handle, a `·` separator, then the path **starting at the domain name, not a "Domains" root** — e.g. `TASK-88 · MTS › dWell Encounter`; Project → `PROJ-x · MTS`. Path segments are links; the ID is a label.
  - A Task's domain comes from the **project's Domain rollup**, not a task field. A **projectless task collapses to ID only.**
- Browser back still handles history (unchanged). The path segments are the only navigational links in the line.

## Ghost-field frame (empty relations)

A profile shows its **full field frame** — every relation the record type can carry, whether populated or not.

- Empty relations render as **labeled ghost pills**: dashed border, muted text, leading `+` naming the field (`+ Project`, `+ Person`, `+ Tag`, `+ Collection`, `+ Resource`, `+ For` on tasks).
- Populated relations render as solid pills.
- **Rendering the ghost is read-side; the tap-to-add action is edit-side** (deferred to the edit slice). Until then a ghost is just a visible empty slot.
- Effect: a sparse record reads as "ready to fill," not half-built.
- *Amended Dec 2026 (Addendum 14):* a **multi-value** relation now always ends with a dashed **`+`** add pill once populated. The ghost is no longer "only when empty" for those fields.

## Dates live in the meta grid, not the pill row (refines "Pills" + "Profile layout grammar")

> ⚠️ **Superseded by Addendum 2 (Framed Layout).** Dates now live in the **rail's DATES section**, not a two-column meta grid. The editable/read-only split and the calendar glyph carry over.

Dates are **not** value pills. The pill row's value pills are the non-date selects only — **Type, Status, Priority.** All dates live in the two-column meta grid:

- **Editable dates** (Date on Note; Due Date, Do Date, Completed on Task) in the left column, each carrying a small **calendar glyph** marking it editable-and-distinct from the read-only timestamps.
- **Read-only timestamps** (Created, Last Edited) in the right column, muted, no glyph.
- A single editable date is **vertically centered** against the read-only stack so it doesn't sit stranded.

## Task Domain pill is read-only (refines "Pills — relation pills")

On the **Task** profile only, the Domain pill **navigates but does not edit** — no caret/picker. A task's domain is a rollup through its project; you change it by changing the project. This is the one relation pill that is navigate-only; every other relation pill keeps navigate+edit.

## Tabbed relation-lists — hybrid load + counts (refines "Tabbed relation-lists")

Notion has no native "what points at me," so back-references are found by querying each referencing database filtered on its relation to this record (`relation contains {this page id}`), **resolving that relation by target-database, never by name.**

- **Load strategy: eager counts, lazy lists.** On open, run a lightweight **count query per tab** and render every tab's count immediately. Hydrate a tab's full record list only when it is opened; cache it. (Replaces "counts come from rollup lengths.")
- **All tabs always shown**, including `0`. **Zero-count tabs stay clickable** and open to a quiet empty state (not disabled) — the count is how you see a tab is empty before clicking.
- Counts are **as of load** (single-user; a refresh re-runs them).
- Rows are **dense bordered rows**: title (serif) + ID handle (muted mono) + a domain chip where the record has a resolvable domain. Whole row navigates. *(This shipped instead of the earlier "list below is cards" intent.)*

## Notes-tab grouping by Type

On the **Notes tab** of any tabbed profile, group rows by Type (reusing the Inbox by-type vocabulary):

- A **multi-Type note appears under each of its Type groups** (intentional double-count — no primary-Type logic).
- Group subheaders show the Type emoji + name + group count.
- The **tab count stays the distinct-note count**; group counts may sum higher. A caption ("N notes · counted under each type") reconciles the mismatch.
- **Notes-tab-only** treatment; other tabs stay flat lists.

## By-type ordering (house rule)

**Everywhere records group by Type** (Inbox bins, the Notes-tab grouping, and any future by-type view): render Type groups in the **Notes database's Type-option schema order, with "No Type" always last.** Not by count, not alphabetical — schema order, so a type always sits in the same place.

## Desktop Inbox (renamed from Triage)

The screen and route formerly "Triage" are now **Inbox** (`#/inbox`; `#/triage` aliases to it). Everywhere this doc says "Triage" as a screen name, read "Inbox." (The `INBOX` all-caps heading and `Sort` pill casing are unchanged.)

- **Rail nav item:** `Inbox (N)` — the count in **parentheses on the rail only**; the screen's "N waiting · One bin at a time." subtitle keeps the count as plain prose.
- **Bins layout is breakpoint-split:** desktop (≥768px) shows bins as a chip row across the top, under the Notes/Tasks toggle, with the selected bin's cards full-width below. Mobile keeps the **vertical stack** (one bin per row). The Notes/Tasks toggle sits **above** the bins (it determines which bins exist).
- **Bins wrap freely (Inbox/Weekly Review Retrofit, July 31 2026)** — on desktop the bin row wraps to **as many rows as needed**, bin open or not; a bin-open state used to collapse it to a single non-wrapping horizontally-scrolling row to leave more room for the opened bin's card list, which hid most bins off-screen (confirmed with the real ~17-Type Notes schema). Retired: **wrap freely, all bins visible beats a hidden few — not a hard two-row cap.**

## Rail treatment (lightened)

> ⚠️ **Refined by Addendum 2 (Framed Layout & Rail).** The rail now sits inside the framed cream panel on the deeper page, and the nav set changed (see Addendum 2). The active-state treatment below is unchanged; the greyed-placeholder list (Today / Domains / Search) is replaced by the new set.

The nav rail sits **on the cream canvas — not a filled sage slab.** Nav items are plain olive text; only the **active** item gets the deeper-sage pill + olive keyline (the standard active state). Greyed placeholders for screens not yet built (Today, Domains, Search). Nav type ~15px, tight vertical rhythm. The bins/cards are the only sage masses; the rail recedes. On a record profile, no rail item is active.

## Titling cascade — *superseded; see Backend Notes §11 (source of truth)*

*Reconciled Nov 14 2026.* This section once described a no-prefix cascade; the shipped code (and Backend §11) uses Type prefixes. Current rule, in short: Task → own text · Dream → `DRM | MMDDYY` · typed title (title field or `[bracket]`) → **`{PREFIX} | {title}`** for typed notes (Nov 2026 change), verbatim for untyped · otherwise `{PREFIX} | {snippet}` / plain snippet · empty → `Untitled`. A typed or hand-edited title is never overwritten; inline profile edits save exactly as typed.

---

# Addendum 2 — Framed Layout & Rail (July 19 2026)

*The app-wide profile **shell**. Supersedes "Profile layout grammar", "Desktop navigation", and "Dates live in the meta grid"; refines "Pills" and "Rail treatment". Body grammars (Project Tasks|Notes tabs, Domain work-spine + reference shelf, status-collapse, tabbed relation-lists) are unchanged and render **inside** this shell.*

## Framed page-on-panel (supersedes "Profile layout grammar")

The app renders as a **lighter cream content panel (`#F6F2E9`), lifted with a soft shadow, on a deeper page background (`#E7E0D0`).** The panel is **centered and capped at a max-width** (~1200px starting point, tune by eye) so the deeper page shows as a **side frame** — the margins are the *page* color, which is what makes them read as a frame rather than blank canvas. On wide monitors the margins grow; the content does not sprawl.

This replaces the old stacked "hero title → pill row → two-column meta grid → body" layout.

## Three-zone shell

Left **nav rail (~150px)** · **main work column** (the record's body) · right **properties rail (~230px)**. The rails are fixed-ish widths; the main column takes the space between (task cards are intentionally not too wide).

**Right rail, top to bottom: Progress → Dates → Properties.**
- **PROGRESS** — the rollup bar + `N of M done`, where the record has one.
- **DATES** *(supersedes "Dates live in the meta grid")* — `Start Date`, `Target Deadline`, the **contextual third row** (Archived → `Date Archived`, else Done → `Date Completed`, else Paused → `Date Paused`, else hidden), then `Created` / `Last Edited` (muted). Editable dates keep the calendar glyph.
- **PROPERTIES** *(refines "Pills")* — the relation + value fields as a **vertical labeled list**: Domain (colored), Priority (stars), Status, People, Collections. **Relations live here, not a header pill row.** Pill *behavior* is unchanged — relation pills navigate + edit (label + caret), value pills edit-only — only their placement moves to this rail.

**"Meta grid" anywhere else in this doc now means the rail's DATES section** (e.g. the `Completed` date in "Completion (tasks)").

**Mobile:** the two rails stack — Progress / Dates / Properties move above or below the body — the main column runs full width, and the task grid drops to one column.

## Task-card grid (main column)

A profile's tasks render in the main column as a **two-column grid** on desktop — blockier, near-square cards (checkbox + serif title at top, date pinned at bottom); **single column on mobile.**

## Relation-pill caret (refines "Pills")

The relation-pill caret uses the treatment shipped on the Project profile (preferred over the earlier style) — canonical app-wide; older screens adopt it in the polish pass.

## Nav rail — set + placement (supersedes "Desktop navigation"; refines "Rail treatment")

Rail set: **Home · Today · Inbox (N) · Explore · Search.** **Domains is dropped** — its browse role is absorbed by Explore; Domain *profiles* are still reached via the Domain pill and breadcrumbs. **Capture is not a rail tab** — it is a **persistent capture affordance** (floating button or bar; treatment TBD). The rail sits **inside the framed cream panel**; the active item keeps the deeper-sage pill + olive keyline.

> ⚠️ **Updated by Addendum 4 (Weekly Review, as-built).** The canonical desktop rail set is now **Home · Today · Inbox (N) · Explore · Search · Weekly Review** — Weekly Review appended **last** (an occasional ritual, not daily wayfinding). The **mobile bottom tab bar is unchanged** (still the original five items) — Weekly Review is reached on mobile via a quiet text link in Today's header instead.

## Scope

Applies to **every profile type.** The **Domain profile is built to this shell from the start**; the **already-shipped Project profile is retrofit** to it in a later polish pass (batched with the caret standardization and the card grid). Profile/detail views use this frame; the Home and Today **dashboards** are separate screens and are not bound by it.

---

# Addendum 3 — Today dashboard (as-built) + app-wide standardization (July 27 2026)

## Today dashboard — as-built (supersedes "Today / This Week / This Month" above)

Shipped as a **hybrid single screen**, not three tabs:

- **Four horizons:** Today, **Tomorrow** (first-class, same treatment as Today), This Week, This Month.
- **Today + Tomorrow** = a **time-slot board**: a **Bank** column + three slot columns **Early Morning · Early Evening · Late Evening** (no midday slot — intentional). The board holds tasks whose Do or Due date = that day (**Do-Date precedence** for placement). A **Today/Tomorrow toggle** shows one day's board at a time — this keeps the drag surface stable and avoids two stacked boards.
- **Slotting:** **drag on desktop, picker on mobile.** Dropping a card into a slot column writes the `Time Slot` multi-select to that **single** value (normalized to one); dropping into Bank clears it. *(This replaced the earlier "tap-to-assign, additive, multi-column" design.)*
- **Overdue strip** above the board. Because the section is labeled, rows carry **no per-row "OVERDUE" badge** and **no separate "Reschedule" control** — the **date pill itself is editable** to reschedule.
- **This Week** = tasks **ordered by day** (Sun→Sat), **not** grouped under day headers; a **fixed Sun–Sat window** that rolls only on Sunday.
- **This Month** = project deadlines + tasks later in the month.
- **Header metric line:** `N planned · M done today · K overdue`.
- **Comparison metric:** week-to-date vs **the same point last week** (e.g. Wed compares Sun–Wed this week to Sun–Wed last week). The *displayed* window stays fixed Sun–Sat; only the metric is week-to-date. Month analog: 1st→today vs 1st→same-day-of-month last month.
- **Domain filter** (All + the six domains) filters the whole screen, keyed to the task's **project-rollup** domain — never a task-level field.
- **Right rail (the glance column):** the day's **calendar agenda** (follows the Today/Tomorrow toggle, read-only), **this week's events** (name · date), and **Domain load** with a **Week / Month toggle**. The calendar is read-only and degrades to "Calendar unavailable" if the feed fails — it never blocks the rest of the screen.
- **Pills:** Status/Priority render as **editable-looking pills** (not plain text); board cards are **compact** (name, priority, status, project — no redundant in-card column label, tightened pill spacing).

## Shared app chrome — one implementation, every screen

The **nav rail**, the **RenitaOS wordmark + version stamp**, and the **Capture affordance** are a **single shared component** rendered by both the dashboards and the `.shell` screens — never duplicated per layout. (Duplication caused drift: mismatched rail height, differing Capture buttons.) Capture's simplified nav is the **same rail component fed a reduced item set**. The Capture button is **one treatment app-wide** — the filled dark-olive **"+ Capture"** pill. *Amended Dec 2026 (Addendum 19):* on the **Inbox only**, that header slot reads **+ New Note / + New Task** (quick-create), and Capture is also a nav item in the rail and bottom bar on every screen. This shared *chrome* is distinct from the profile `.shell` **grid** that dashboards are exempt from (Addendum 2 Scope): dashboards skip the grid but still use the chrome.

## Framed panel — vertical behavior (new; complements the max-width rule)

The cream panel **grows to fit its content on every screen**: min-height = viewport, then grows with content; the deeper page background sits behind it all the way down; content never spills past where the panel ends. Today is the reference; the `.shell` pages match it.

## Inbox — open-bin view

- The bin header (**name · count · Select**) sits on **one row**; the Select control is beside the bin name. *Amended Dec 2026 (Addendum 19):* in Select mode a card tap toggles it, selected cards are ringed, and **Select all · Deselect all** sit beside "N selected"; at 0 selected the bulk actions answer with a hint and write nothing.
- That header **+ its divider is a sticky header**: cards scroll **under** the divider while the bin identity and Select stay pinned to the top.
- **Tight gap** between the bin header and the first card.
- **Bulk-select actions** sit **near the Select/Done button at the top**, sized like it but a different color — not in a bottom bar. *Amended Dec 2026 (Addendum 16):* **Notes: Project · Tag · Status · Delete; Tasks: Project · Status · Delete** — Project files every selected record.
- The redundant top-right **"N to Sort" is removed**; the **"N waiting"** subtitle is the single count.
- **Row layout — shipped (Inbox/Weekly Review Retrofit, July 31 2026)**, Addendum 6's **action** row pattern: a fixed-width date-left spine, then the content cluster (title + mono handle inline, a one-line muted/ellipsized body snippet, then pills), then a wider right-aligned status column (Tasks only — Notes have no per-card status control, Refresh is how a note leaves Inbox, so their row's status column stays empty rather than showing a redundant "Inbox" everywhere). *Amended Dec 2026 (Addendum 16):* the Notes status column is no longer empty — it holds the card's **File** button (Tasks: below the status control). *Amended Dec 2026 (Addendum 19, D3):* Tasks lose their status control too — both columns hold only **File**, and a task's status is chosen in its File panel. *Amended Dec 2026 (Addendum 15):* in a Notes bin's **Review** mode, **File & Next** is a second way a note leaves Inbox — the same Status write as Refresh, one note at a time. See Addendum 6 for the full spec and the per-surface palette split.

## Typography — enforced app-wide

The "Typography & casing conventions" rule (prose = serif, data = sans; sentence case by default, with **dashboard titles / No Type / Sort** as intentional casing exceptions) is now enforced across every screen. Page titles are **serif**; **dashboard titles render ALL-CAPS** ("TODAY", "WEEKLY REVIEW") — **INBOX** is the same pattern, in the serif voice, not sans (see the Typography & casing conventions section above).

## Infrastructure

The runtime plumbing — the `notion-proxy` Cloudflare Worker, its secrets, the multi-account Google Calendar auth, the repos, and the deploy flow — lives in **`RenitaOS-Infrastructure-and-Deployment.md`**. The right-rail calendar agenda reads through that Worker's read-only `/calendar/events` endpoint.

---

# Addendum 4 — Weekly Review (as-built)

*The standalone `WeeklyReview.html` ported into the app per the Weekly Review Build Brief. Where this addendum and the body text above disagree for this one screen, this addendum wins.*

## Layout — single-column ritual

Weekly Review is a **dashboard** — chrome yes (the shared nav rail / wordmark / Capture affordance), the `.shell` three-zone profile grid **no** (Addendum 2 Scope). This screen has no Today-style glance content (no agenda/domain-load column to fill), so the 230px right-rail column is **dropped entirely** for this one route and its width goes to the main content column instead — verified with an isolated layout measurement, not eyeballed: the grid math was already correct in an earlier pass, but reserving a column for Capture alone left it empty dead space below the button, which read as a layout bug even though the divider/content genuinely filled the (narrower) column they had. **Capture renders inline in the header** (top-right, matching where it actually sits on Inbox) but is **pinned to the same 230px width** Today's rail gives it — same button size as Today's, without reserving a column that has nothing else in it (same precedent as `.shell-topbar-actions .dmn-capture`'s own width pin). Everything else — the full three-act sequence (Review → Reflect → Plan), **including** Act 3's two-week calendar and six 1% goal boxes — runs top to bottom in the main column; the standalone's local two-up (calendar beside goals) didn't survive contact with a real two-week calendar grid and was retired in favor of a straight stack.

The title + week-nav + Capture header sticks to the top of the main column on scroll, flush (no offset gap for scrolled content to peek through above it) — same spirit as Inbox's own sticky bin header (Addendum 3).

Act headers are a numbered olive ring (1/2/3) + serif act title + muted serif subtitle over a hairline divider — no colored act bands (the standalone's blue/purple/green act tints are retired).

## Metrics — two tiers

- **Tier 1** (four headline numbers, sans, retrospective): Completed this week · Completion rate · Overdue · Notes to file (the live count of **Inbox-status** notes — Active notes are already-processed and live in the Review panel instead, not counted here). *Amended Dec 2026 (Act 1 switcher):* the **Notes to file** tile is a link — it scrolls to Act 1 and selects Inbox → Notes.
- **Tier 2** (glance band): condensed one-row-per-In-Progress-project list ("N of M done", derived client-side from already-fetched task data, not a guessed Projects rollup) + six Domain tiles, laid out **two rows of three** (completions this week, a week-over-week ▲/▼ delta, and a quiet "dormant this week" treatment when a domain has zero completions **and** zero notes that week). A task whose project carries no resolvable domain buckets under a **"No domain"** label/tile (never a bare `?`), same as everywhere else in the app.

## Inbox / Review panels (Act 1)

Two panels replace the standalone's separate "Completed/Needing attention" split and Note Station, each with its own **Notes / Tasks toggle**:

- **Inbox panel** — unprocessed items needing a first pass. Notes track = Notes with Status = Inbox (Backend Notes §5's "unprocessed" marker); Tasks track = active tasks overdue or due this week.
- **Review panel** — the retrospective look-back. Notes track = Active-status notes **created or edited in the viewed week** (*amended Dec 2026, Addendum 18 — was every Active note, which piled up week after week*); Tasks track = tasks completed this week.

The Tag Station stays a separate section below both panels, unchanged.

**Act 1 switcher (Dec 2026, #130 — supersedes the stacked layout above):** Inbox, Review and Revisit (Addendum 17) are **one panel** with a segmented switch, **Inbox (N) · Review (N) · Revisit (N)**, counts always visible. The track definitions above are unchanged.
- **Notes / Tasks** sits on its own row **above** the switch, in a **sand** pill (`#EFE7D6`, active `#8A6A3A`) so it reads as a different control from the green tab switch — side by side, the two looked like competing tab groups (Nita's live call). On Revisit it is **hidden with `visibility: hidden`** (#132): its space is kept, so the switch never shifts between tabs. Revisit is notes-only by design (Tasks have no Revisit property; they return via Do/Due Date on Today). Inbox and Review bring it back with that tab's last Notes/Tasks choice. *(Tried and rejected live: below the switch, and on the switch's line at the far right.)*
- **Default tab** = the first non-empty in the order Inbox → Review → Revisit (Revisit only on the current week). An explicit choice is kept in module state across week navigation.
- Each tab shows the **first 10 rows + "Show all N"**, expanding in place (per tab and track).
- **Revisit on a past week:** the tab is disabled with the tooltip "Live — view the current week"; a remembered Revisit choice shows that line plus a "Jump to this week" link.
- **Revisit with 0 due:** "Nothing waiting." plus the "{N} coming back next week" line if any.
- **Review → Notes, Pinned (Dec 2026, Addendum 18):** on the current week a **Pinned** group sits on top, then **This week**; the switch reads "Review N · M pinned". Past weeks hide the Pinned group.

## Freeze-on-save + week-over-week

The metric window for a review week is Sunday 00:00 → **min(now, Saturday 23:59:59)** of that week. On Save, the window's stats are written into the record's frozen columns (`Completions`, `Notes Captured`, `Overdue %`, `Top Tags`, `Top Types`); re-saving refreshes them. **Live vs frozen:** the current in-progress week always renders live "so far" numbers; a past week with a saved record reads its frozen snapshot instead of recomputing. Text (reflection answers, outlook intention, 1% goals) is exempt from the freeze — always editable/savable regardless of the displayed week. Week-over-week top-line totals read **last week's frozen `Completions`** directly (no recompute; no delta shown if last week's record is missing); per-domain deltas recompute both weeks live off task data, since only one aggregate total is frozen.

## Reflection-as-note

On Save, a companion Note is upserted (never duplicated) as the week's complete reflection artifact:

- **Title (verbatim, never regenerated):** `Weekly Review Reflection — week ending {Mon D, YYYY}`.
- **Body:** the four reflection answers, then the Two-Week Outlook intention, then the six 1% goals (domain-labeled) — heading/paragraph block pairs, empty sections skipped.
- **Classification:** Type = Reflection · Domain = RCBS · Collection = Weekly Review · Status = Active.
- **Upsert key:** the Weekly Reviews record's own relation to Notes (a schema addition — see `RenitaOS-Backend-Notes-Template.md`); a null/missing relation falls back to matching Type = Reflection + Date = the week-ending Saturday, and self-heals that legacy note into the relation on save.

## Write-layer conformance

Task completion in-review and project priority both write the **canon** Status/`Completed`-date and Priority fields (real stars) — the standalone's old first-checkbox write is retired. The Inbox/Review panels' status writes use the real `status` property. A single **global domain filter** (Today's idiom) replaces the standalone's separate domain + project filter bars. Dates are local `YYYY-MM-DD`; rich text over Notion's 2000-char cap is chunked on write. Sessions metrics (`Sessions Count`, `Session Success %`) are left unwritten — no session data flows yet.

## Calendar

Silent, read-only, via the same `GET {PROXY}/calendar/events` Today's right rail already calls — no interactive Google auth, no per-session sign-in. Degrades to "Calendar unavailable" without blocking the rest of the screen.

---

# Addendum 5 — Find (as-built)

*Explore (browse) and Search (retrieve) shipped per `RenitaOS-Find-Build-Brief.md` as **one screen, one rail item — "Find"** — over one shared in-memory index. Each of the seven entity tabs is a small dashboard: **Insights** (descriptive — what's in here) over a **Library** (the full list). Where this addendum and the body text above disagree (including Addendum 2/3/4's rail-set mentions), this addendum wins.*

## Rail set — supersedes every earlier list

**Home · Today · Inbox (N) · Find · Weekly Review.** Every earlier "… Explore · Search …" rail set in this document (Addendum 2, Addendum 3, Addendum 4) is superseded — Explore and Search no longer exist as separate rail entries or routes. `#/find` is the route; `#/explore` and `#/search` alias straight through to it (old links, muscle memory). Find carries **no count** (it's not a queue). Mobile bottom bar drops from five items to four (Home · Today · Inbox · Find); Weekly Review stays desktop-rail-only per Addendum 4. *Amended Dec 2026 (Addendum 19):* **Capture** is appended to both — desktop rail Home · Today · Inbox · Find · Weekly Review · Capture; mobile bar Home · Today · Inbox · Find · Capture. *Amended Dec 2026 (Addendum 20):* **Overview** joins the desktop rail just before Weekly Review — Home · Today · Inbox · Find · Overview · Weekly Review · Capture. Like Weekly Review it is desktop-rail-only; on mobile it is reached from the Overview link in Home's and Weekly Review's title rows.

## Layout — single-column, same trade as Weekly Review

Chrome yes, the `.shell` three-zone profile grid no (Addendum 2 scope) — Find has no per-record right rail, so it takes the same single-column trade Weekly Review does (Addendum 4): the 230px column is dropped, and Capture rides inline in the header, pinned to that same width. A single **search bar** and the **global domain filter** sit in that sticky header, screen-level (not per-tab); the seven-tab row lives in the body below it.

## The index — one build, shared by every tab and every Insight

On screen entry, all seven browse databases (Notes, Tasks, Projects, Tags, People, Collections, Resources) plus Domains (resolution-only — id → code/color map, never its own tab) are fetched in parallel, each paginated to completion. The result is cached at module scope for the page session — switching tabs, typing in the search box, toggling the domain filter, and every Insight all read that one in-memory index, never Notion again, until a quiet **Refresh** link re-runs the whole build.

Every cross-reference is resolved **locally**, never a second network round-trip per record:
- **Domain.** Notes/Projects read their own domain field/relation; a **Task's domain is the rollup through its first Project**, looked up in a project-id → domain map built once from the Projects fetch (not the per-task live lookup the Task profile's own resolver uses — that one exists for a single record, not an index of every task). Tags/People/Collections/Resources carry no domain.
- **"N of M done" (Projects).** Reads the completed-count rollup directly when the schema has it (the same rollup property the Project/Domain profiles already resolve for their own cards), falling back to `round(progress × total)` only when that rollup is absent.
- **Member counts (Tags Top-10, Collections Top-3).** Every database that carries its own relation property pointing at Tags/Collections (the same reverse-relation set the Tag/Collection profile's own reference shelf already reads) is tallied once over pages already in memory.
- **Reverse lookups** power the Tags/People pills and People's Recent Activity Insight: which Notes relate to a given Tag or Person, and which Projects relate to a given Person — all built by walking the already-fetched pages once, not queried per row.

## Screen frame — search bar, tab row, the takeover

A single search bar, pinned in the sticky header, ~180ms debounced, reads the cached index only (no network per keystroke). Below it, the seven-tab row. **Empty bar** → the active tab's Insights + Library render in the body. **Non-empty bar** → unified results (grouped by entity type) replace that body, and the *same* tab row becomes **scoping chips**: clicking a tab narrows results to that entity's full ranked list; a "Search everything" chip (shown only once a scope is set) clears back to the unified view. A fresh search always starts unified, regardless of whichever tab was active in browse mode. Clearing the bar restores the tab's Insights+Library.

## The seven tabs — each a Search → Insights → Library dashboard

**Library** (every tab): a flat, dense-bordered row list built on **Addendum 6's rail-less "navigation" row pattern** — a fixed-width **date spine on the left** (`created_time`, compact "Jul 12", year appended only when it isn't the current year), then the content cluster (title + handle, then a pills row carrying the domain chip alongside **entity-specific pills**, olive-on-sage; a Task's Priority renders as the shared `renderPriorityValue` stars, never a colored pill), with the **right side left open** rather than stretched to the panel edge. No body snippet on these rows — Find is navigated by title/handle, not a body preview, and that treatment stays Inbox's own "action" row pattern (Addendum 6, shipped in the Inbox/Weekly Review Retrofit). The domain chip is the only colored element on the row — and resolves to **no chip, never a literal "undefined"**, when a record has none. **Sorted by `created_time`, newest first, on every tab** — this replaced the earlier per-type Notes grouping; the Type breakdown now lives in Notes' own Insight instead. Zero-count tabs stay clickable to a quiet empty state.

**Insights** (per tab): a compact band above the Library, either the **chart primitive** (below) or a plain serif-title/muted-sans-metric list (no pill background) — either way quiet enough that it never outshouts the Library or competes with the domain chips for color. **"Recently Added" was removed from every tab** — redundant once the Library itself is already sorted by date added; the tabs that lost it were refilled with a chart instead. Per tab:

| Tab | Insights | Library pills |
|---|---|---|
| Notes *(default)* | **Notes by Type** (sorted bar chart, two-column, zero-count Types excluded) · Top 5 Tags (list, by Note count) | Type(s) + Tags |
| Tasks | **Tasks by Domain** (sorted bar chart, single column, domain-colored, via project rollup) | Status + Priority (stars) + Project |
| Projects | **Projects by Domain** (sorted bar chart, single column, domain-colored) | Status + "N of M done" |
| Tags | **Top 10 Tags** (sorted bar chart, two-column) · Recent Activity | up to 5 most-recent distinct Note-Types |
| Collections | **Top 5 Collections** (list, by member count) + Recent Activity, side by side in a **two-column panel** — the one tab where both Insights fit comfortably that way | — (base row only) |
| Resources | **Resources by Type** (sorted bar chart, two-column; falls back to Recent Activity only if the Type field can't be resolved) · Recent Activity | — (base row only) |
| People | Recent Activity only | Note-Types + Project |

**Recent Activity** (Tags/Collections/Resources/People — a shared definition, not four separate ones): the records that *carry this entity's relation* (a Tag's related Notes/Projects, a Resource's referencing Notes, a Person's related Notes/Tasks — whichever source databases actually carry that relation), ranked by whichever of `created_time`/`last_edited_time` is more recent, ~5 compact links (title + date, navigates). Always the full **global** set — never domain-filtered, same as every other cross-cutting Insight (§7 below).

### The chart primitive — one sorted bar chart, not two shapes

Every breakdown Insight is **the same primitive**: a sorted horizontal bar chart, one labeled bar per category, length scaled to the largest count, ranked descending, count labeled. *(An earlier draft tried a single-color stacked "load bar" — modeled on Weekly Review's own Domain-load component — for Notes/Tasks/Projects/Resources; it was retired: a single-color stacked bar can't separate its own segments. One labeled row per category fixes that — the label distinguishes categories, the length carries magnitude, no color is needed to tell them apart.)*

- **Sort by count descending** — a deliberate exception to the schema-order house rule, which governs *navigational* groupings (Inbox bins, note-Type groups) for stable placement; a magnitude chart's whole job is rank, so it sorts.
- **Two-column, column-major** for the large sets (Notes by Type ~17, Tags Top-10, Resources by Type): rank reads top-to-bottom down column 1, then top-to-bottom down column 2 — not left-to-right. Bars share one scale across both columns. One column on mobile, same rank order, stacked.
- **Single column** for the short sets (Tasks/Projects by Domain, 6–7 rows).
- **Notes by Type / Resources by Type** exclude zero-count categories. **Tasks/Projects by Domain** show all six domains regardless of count (a stable shape, not a bar that reflows as counts change) plus a **"No domain"** bar when applicable — a resolution miss buckets there, never silently uncounted, never a stray `"undefined"`.
- **Color discipline:** **by-*domain* bars are domain-colored** (Tasks/Projects by Domain — this is wayfinding, the app's one saturated system; the "No domain" bar uses the canonical no-domain hex). **By-*type*/by-*tag* bars (Notes by Type, Resources by Type, Tags Top-10) stay single-color olive-on-sage** — Type and Tag color is ambient, never wayfinding; never rainbow these, since the labeled rows — not color — do the separating.
- Under a single-domain filter, a by-domain bar simply **collapses to that one domain's bar** — no special-casing, since the records feeding it are already domain-filtered before the chart ever sees them.
- **There is no donut phase.** An earlier draft planned SVG donuts as a Phase 1.5; that plan was deleted before any donut code was ever written — every chart on this screen is a bar, full stop.

("Status breakdown" is deliberately omitted from Tasks/Projects Insights — that lives on Today/Domain profiles; repeating it here would blur into evaluative territory, see the Home boundary below.)

## Domain filter

Same **All + the six** control Today/Weekly Review use. On the three domain-bearing tabs (Notes, Tasks, Projects) it scopes **both** the Library and the Insights (e.g. Notes' breakdown and Top-5-Tags recompute within the selected domain). The four cross-cutting tabs (Tags, People, Collections, Resources) have no domain — they keep their full list **and** their (always-global) Insights, with a quiet "not domain-scoped" caption, rather than going empty. In unified search, the same split applies: Notes/Tasks/Projects results are domain-filtered; cross-cutting matches still appear, captioned.

## Search — ranked, over the same index

Ranking within a group: exact title → prefix → title token/substring → fuzzy title (Levenshtein, threshold scaled to query length — the same table `js/similarity.js` uses for Capture's autocomplete, duplicated inline since this file stays a self-contained classic script) → a resolved-relation `metaBlob` match (title/types/status/domain code/relation names/handle) — tiebroken by recency (`created_time`, then `last_edited_time`). Unified results group Notes · Tasks · Projects, then Tags · People · Collections · Resources, capped ~5 per group with a "Show all N" that sets the same scope the tab-row chips do. A query shaped like `PREFIX-123` resolves straight to that record, skipping ranking, matched against handles already in the index (never a hardcoded prefix list). Search state (`q`/`domain`/`tab`) reflects into the hash via `history.replaceState` — never a `location.hash` assignment, which would re-fire the router and rebuild the index on every keystroke — so a search survives refresh and is shareable without any extra network cost.

## The Home boundary — descriptive, not evaluative

Find's Insights answer *what is in here*: composition (breakdown by Type), prominence (Top-N by member count), freshness (Recently Added / Recent Activity). Home's still-deferred layer answers *what needs attention*: drift, dormancy, on-this-day, pulses, comparison-to-baseline. These don't overlap, and shipping Find's Insights does not pull Home's scope forward — an "insight" that starts judging neglect or change-over-time belongs to Home, not here.

## Phase boundary

**Phase 1 (shipped):** Insights as the one sorted bar-chart primitive and lists, per the table above; no body-text search — the index's `body` slot exists on every record but stays empty; matching is title + `metaBlob` only. **No Find row ever shows a body snippet** — a permanent decision, not a Phase-1 gap (that treatment is Inbox's own "action" row pattern, Addendum 6).
**Phase 2 (not built):** body-text search only — Notes first, hydrated on demand or as an idle background build (not eagerly on entry, since no Find row snippet couples hydration to first paint), `last_edited_time`-keyed incremental cache, a results-only match excerpt on a body hit.

*(There is no donut phase — an earlier plan was deleted before any donut code was ever written.)*

---

# Addendum 6 — Rail-less layout (system-wide rule)

*Introduced while building Find, but the rule is not Find-specific — it governs every screen that renders **no right rail** (Find, Inbox, and Weekly Review's mini-inbox now; Home once built — see the Roadmap). Where a screen's own addendum (e.g. Addendum 5) describes a row shape, this addendum is what that row shape is built on.*

## The problem it fixes

On a screen with no right rail, a single content column expands to fill the whole panel, and row metadata (a date, a status) gets pinned to the **panel's own far edge** — splitting each row into a barbell: a left cluster, a dead valley, and a stranded edge cluster. The rail was never what made a screen read as finished; **filled, column-aligned content** was. Content stretched full-bleed reads as unfinished; the same content in aligned columns with a used middle reads as polished. (This is the same root cause behind Weekly Review's sparse lower sections, e.g. its Domain-load bar — see the Roadmap.)

## The rule — a shared content measure, plus a choice of two row shapes

**Content measure + right gutter** (every rail-less screen): the content column takes the full panel width **minus `--railless-gutter`** (a modest reclaim — smaller than Today's ~230px rail, so the width stays *used* rather than handed away as void). Content stays **flush-left**, on the same left edge as Today and the nav rail. The gutter is a right margin on the content column itself, never a centered/narrowed panel — narrowing the panel would shift the left edge and break that alignment. `--railless-gutter`, the derived `--content-measure` (`calc(100% - var(--railless-gutter))`), and `--railless-date-col` (the fixed-width date spine both row patterns below share, sized for the longest date form a row will show) are defined once, in `:root`, alongside the framed panel's own `--dmn-max-width` (Addendum 2/3's max-width rule) — shared tokens, not hand-tuned per screen.

**Two row patterns**, chosen by whether the row has an *action* — both put the date on a fixed-width **left spine** rather than pinned to the panel's far edge, which is what actually fixes the barbell (metadata stranded at the edge, a dead valley in the middle):

- **Navigation rows (Find's Library)** — date spine, then the content cluster (title + handle → a pills row: domain chip + type/status pills). **Right side stays open** — a clean, deliberate margin, capped to a reading measure rather than stretched to the panel edge. **No status control, no body snippet** — the record is reached by title/handle, not triaged from the row, so there's nothing to put on the right and no body preview worth the pull.
- **Action rows (Inbox screen + Weekly Review's mini-inbox — shipped, Inbox/Weekly Review Retrofit, July 31 2026)** — same left date spine + content cluster, but the content cluster adds title + **mono handle** inline, then a **one-line body snippet** (muted sans, ellipsized) beneath it, then pills; the row gains **one right-aligned status column** (`--action-status-col`, 150px) — sized wider than a stray pill so it reads as a deliberate column, caret at its right edge. The snippet/pills fill the middle (recognition/triage context); the status column is where the row's actual action lives. **Notes carry no status column content** — a note's Status is always "Inbox" for the whole row list it appears in on the Inbox screen (Refresh, not a per-card control, is how it leaves), so that column is simply reserved-but-empty there rather than showing a redundant repeated value; Tasks and the Weekly Review mini-inbox's own Status dropdown both populate it for real.

**General principle:** any *sparse* element — a lone bar, a single stat line — column-aligns or sits within the measure, rather than spanning the full panel width. Apply this same read wherever a screen has a thin, mostly-empty full-width row (Weekly Review's Domain-load bar is the next candidate — see the Roadmap).

## Action-row container: sage cards vs. borderless rows (per-surface, deliberate)

The action row's *internal* layout (date spine + content cluster + status column) is identical on both surfaces it ships on — only the **container** differs, by design, per the Inbox/Weekly Review Retrofit brief:

- **Inbox screen** (`#/inbox`, active triage — each item a discrete thing you act on) — the action row renders **inside a filled sage card**: fill `#E7ECD6` (the canonical sage-card fill, matching Weekly Review's tiles — this is what "the bins/cards are the only sage masses" above actually means for this screen; it had drifted to a near-white cream that washed out against the cream panel behind it on desktop, now corrected), dark olive left edge unchanged. Every inner pill/ghost lightens to `#F1F0E4` so it still separates now that the card itself is sage, not cream — sage-on-sage would otherwise vanish. Domain chips are unaffected (already carry their own inline color). The Tasks-only status control gets a lighter fill plus a visible border (`.tg-status-chip`) so it reads as a tappable control, not just another value pill.
- **Weekly Review mini-inbox** (the `INBOX N` / Notes·Tasks note-filing section embedded in the dashboard — a section inside a dashboard, lighter) — the action row renders on **existing borderless rows**: no card fill, no green/olive edge. Un-barbelling here is pure repositioning (date left, status right), not recoloring.
- **Find's Library** — the sibling **navigation** row pattern (no status column, no snippet), also borderless on cream. Never gets the sage-card treatment.

Three inbox-family surfaces, three deliberately different containers — not drift to fix silently. Nita's framing: *Inbox screen = filled sage cards (active triage); WR mini-inbox = borderless rows (a dashboard section); Find = borderless rows on cream (navigation).*

## Adoption status

- **Find** — shipped (Conventions Addendum 5), the **navigation** pattern: date-left spine, content cluster, open right margin, no snippet ever (a permanent decision — see Addendum 5's Phase boundary).
- **Inbox screen + Weekly Review mini-inbox note rows** — shipped (Inbox/Weekly Review Retrofit, July 31 2026), the **action** pattern: date-left spine + title/handle + snippet + a wide right-aligned status column, sage cards on the Inbox screen, borderless on Weekly Review (see the container section above). Weekly Review's mini-inbox snippet required a bounded body fetch (Status=Inbox notes only, same size class as the Inbox screen's own backlog) added alongside this retrofit — Weekly Review previously loaded no note bodies at all.
- **Home** — built to it from the start: the shipped dense "navigation" row, with a right-zone reason/evidence line (Addendum 8).
- Profile/detail views keep the `.shell` three-zone grid (Addendum 2) and are unaffected — this rule is about rail-less screens only.

## Bug fixed in passing

A record's domain must resolve to **`null`, never the literal string `"undefined"`** — per §1/§7 of the Find brief (task domain via project rollup, else null), a resolution miss renders **no chip**, not a stray "undefined" one. Guarded both where the domain is resolved (coalesce to `null`, not an object with an undefined `.code`) and where the chip renders (check for a real `.code`, not just a truthy object).

---

# Addendum 7 — Compose (as-built, Phase 1)

*The long-form authoring surface (`RenitaOS-Compose-Build-Brief.md`). Pairs with Addendum 2 (framed shell) and the Edit Slice build brief (the shared write layer + Step F block ops Compose extends).*

## The Note-profile-vs-Compose division

The Note profile *displays* a body and does light block ops (edit text, append a line, toggle a to-do, delete a block — Step F, unchanged). **Compose *authors* one** — block-type creation/conversion, slash-commands, markdown shortcuts, mid-document insertion, and (Phase 2) reorder all live here instead, exactly as the Edit Slice brief deferred them. A Note profile's "Open in Compose" link is the durable bridge between the two: display-and-light-edit vs. full authoring, never both on one screen.

## Chrome, not `.shell`

Compose renders into the same framed shell (`ensureFramedShell()`) every profile and dashboard uses — nav rail, wordmark/version, Capture affordance — but leaves the properties rail (`dmnProps`) empty, exactly like Home/Find's own single-column trade (Addendum 6). Its writing column (`.cmp-wrap`, capped ~620px, centered within `dmnMain`) is Compose's own addition on top of that shared shell, not a different chrome. No rail item is ever active while composing, same as any profile.

## The core inversion

In Capture, a blank line **delimits separate notes**; in Compose, a blank line is a **paragraph break within one Note** — Compose always writes exactly one Note with real Notion blocks, never a split. Enter commits the current block and starts a new paragraph block below it; Shift+Enter is a soft line break within the current block.

## Details strip reuses the edit-slice pickers verbatim

*(Dec 2026: the strip is now Type · Domain · Date · Tags · People · Collections · Project — see Addendum 14.)* Type/Domain/Tags/People/Date render via the exact same picker-rendering functions the Note/Task/Project profiles already use (`renderPfeTypePopover`, `renderPfeRelationPopover`, `renderPfeDatePopover`/`renderPfeDateRow`, `renderPropRow`/`renderRelPill`/`renderGhostPill`/`renderValuePill`) under `entity: 'compose'` — the popover open/close state (`pfeState.popover`/`pfeOpenFor`/`pfeTogglePopover`) is fully shared. Only the field *writes* are Compose's own (a separate `withComposeBusy` mutex, not `pfeState.busy`, and their own click-delegation branch) — a Details-field edit on a still-unsaved note has nothing to `PATCH` yet, so it stages the value locally and that edit becomes the note's creation write; once the Note exists, every field writes immediately through the same shared primitives (`resolveRelationNames`, `addRelationMember`/`removeRelationMember`/`setRelationSingle`, the property-patch builders) every other profile uses.

## Autosave

Debounced (~1.5s idle) + save-on-blur + save-on-route-away, diffed against a `lastSaved` snapshot: a block with no id appends (`after` the previous block's real id, for position); a changed block `PATCH`es; a block missing from `lastSaved` archives (`PATCH archived:true`); **a block whose *type* changed archives + recreates** (Notion has no block-type-change endpoint — same archive+recreate primitive Phase 2's reorder will use). First save creates the Note at **Status = Active** (skips the Inbox triage queue — an authored note isn't an unprocessed capture) with whatever title/Details/blocks are already staged, in one call.

## Status

**Phase 1 shipped** (§11 of the build brief) — title, Details strip, all eight v1 block types via slash menu + markdown shortcuts, insert, autosave, load-existing + new. **Phase 2 (drag reorder) not yet built** — still deferred, isolated, Phase 1 stands without it. The Capture → Compose escalation ("expand to Compose") is a separate, later, sealed-Capture slice — not part of this pass.

---

# Addendum 8 — Home (as-built, July 31 2026)

*Written from the code on `main` during the Oct 3 2026 reconciliation. **Live-verified Nov 12 2026** — Nita confirmed the drift flags match reality. **Visual refresh Nov 2026** (see "Visual refresh" below) — computation unchanged except the catch-all exclusion.*

## Role — noticing, not seeking
Home is the **evaluative** surface: *what needs attention, what shifted*. It is the counterpart to Find's descriptive Insights (Addendum 5, "The Home boundary") and to Today's seeking/planning board. **Read-only** — Home writes nothing, **with one named exception: the Revisit act** (Delete · Push · File, each with Undo — Addendum 17, approved Dec 19 2026). The **Pinned strip** (Addendum 18) is navigation only and doesn't change this rule. *Dec 2026:* **Overview** (Addendum 20) is the look-back counterpart: it tells what a calendar period was about and doesn't flag what needs attention, so Home's role is unchanged.

## Frame
Shared chrome (rail + wordmark + Capture), **no `.shell` grid**, rail-less single column per Addendum 6 — same trade as Find and Weekly Review. Header: long date (ID-line position) · serif **HOME** title · Pulse line; header actions = **New** (Compose) + **Capture**. Every row reuses the shipped dense row (`.pf-row`); the only Home-specific piece is the right-zone reason/evidence text.

## The window — rolling, not weekly
Every comparison is **Window A = last 14 days (through today)** vs. **Window B = the 14 days before that**, anchored to refresh time, local dates. Deliberately **not** Sunday-anchored: Home asks "what shifted lately," not "how's this calendar week" (that's Today/Weekly Review).

## Running order (each band hides entirely when empty)
1. **Pulse** — a digest of the bands below, not its own computation: `Inbox N · N drifting · N shifts`, each segment omitted at zero.
2. **Needs attention**
   - **Projects drifting** — In Progress, zero task completions in A, not created within A, not fully done.
   - **Domains drifting** — has ≥1 In Progress project, but **no** completions **and no** new notes in A (one new note clears it).
   - **Worth closing** — In Progress project with every task completed and nothing completed in A. Never double-flags with "drifting."
   - **Dormant** — domain with zero In Progress projects. Not window-scoped; rendered **muted, lowest priority** (often dormant by choice).
3. **Trends** — candidates: rising tag / **emerging theme** (prior ≤1), rising domain, mode shift by Type, tag co-occurrence pairs. One strength formula co-ranks them: `r = (c+1)/(p+1)`, `strength = c × r`. Floors: count ≥4 and r ≥1.5 (co-occurrence: ≥3 notes, r ≥1.5). Cap: **top 5**, co-occurrence at most 2 of them. Rows read `… · c · was p`.
4. **On this day** — notes whose **Date field** (never `created_time`) matches today's month+day in a prior year, grouped by years ago.

**All quiet:** if Pulse and every band are empty, one serif line replaces the body — "All quiet — nothing needs noticing today."

## Data rules
Domain attribution is always the **project rollup** (task → project → Domain), never a task-level field; an unresolvable domain renders **no chip**. "Fully done" prefers the Projects completed-count + total-task rollups, falling back to counting loaded tasks. Multi-Type notes count under each Type (by-type house rule).

---

## Visual refresh (Nov 2026) — Weekly Review's language
Approved from a rendered mock. Presentation only; every rule above stands except where noted.
- **Header:** long date · serif HOME · italic sub "What's shifted in the last 14 days". The Pulse *line* is retired.
- **Metric tiles** (sage, `.wr-metric` treatment): Inbox · Projects drifting · Domains drifting · Shifts — **always shown, zero included** (a tile row reads zero as information). A non-zero drift count renders in amber `#8a5a1f`, Home's single "look here" accent.
- **Domain strip:** all six domains in their own colors, each tile linking to its Domain. **Drifting** = outlined + dot; **Dormant** = faded; otherwise **Active**. This *replaces* the "Domains drifting" and "Dormant" row lists.
- **Pinned strip** (Dec 2026, Addendum 18): a quiet **PINNED** strip below the tiles and domain strip, above the numbered acts. Unnumbered; hides when empty; never affects All quiet.
- **Sections** are numbered serif acts (`.wr-act` treatment), numbered only among those that render: **Revisit** ("notes you set aside for now", Addendum 17) → Needs attention ("what's gone quiet") → Trends ("what's rising") → On this day ("from past years").
- **Project cards** (Projects drifting, Worth closing): sage card, 4px left edge in the domain's text color, title + handle, domain chip + evidence, and a **4-week completion sparkline** (weekly buckets ending today). Evidence = "last done N days ago" (most recent completion *ever*, not just in-window) or "no completions yet"; Worth closing = "all N tasks done · quiet 14d".
- **Trend cards:** kind label (Emerging theme / Rising tag / Rising domain / Mode shift / Showing up together), a plain-language name, and two bars — last 14d vs prior — scaled to the larger.
- **On this day:** a dark years-ago badge beside that year's note cards.
- **Catch-all exclusion (logic change):** each Domain's **Inbox/Admin** project is never flagged as drifting or worth closing — it's a bucket, not a project. Its tasks still count toward its Domain.
- **All quiet:** tiles + domain strip still render; the one serif line replaces the sections.
- Mobile: tiles 2×2, domain strip 3×2, cards single-column.

---

# Addendum 9 — Capture → Compose escalation (Nov 2026)

*Built as its own sealed-Capture slice, alongside the long-capture overflow fix. Pending live verify.*

- **Entry point:** a quiet text link, `Compose ↗`, top-right of Capture's header (opposite `×`; the header is a three-column grid so the CAPTURE label stays centered). Text treatment, not a button — it's an escape hatch, not a second primary action beside Save.
- **When it shows:** only when the capture will become **exactly one plain Note** — the same eligibility as the optional title field (not a `+task`, not a Dream day-merge, not a bare relation token, not a multi-entry braindump), in Type mode, with something written. Note: a **blank line splits a capture into separate entries**, so the link hides once one is typed — that's Capture's grammar, unchanged.
- **What carries over:** explicit title (title field or `[bracket]`), Type (resolved emoji-proof against the live options), Domain, Tags, People, Projects, and today's Date. **Each Capture line becomes its own Compose paragraph** (tokens stripped). Relation tokens follow Save's rule: confirmed matches link; a tapped-to-create new one is created at hand-off; an unconfirmed suggestion is dropped.
- **No Inbox write.** Nothing is written to Notes from Capture; the payload rides to `#/compose` via `sessionStorage` (read-once, ignored after 10 min), and Compose's normal debounced autosave creates the Note at **Status = Active**. Capture clears itself before navigating, so Back can't resurrect the draft into a duplicate save.
- **Projects** ~~have no field in Compose's Details strip — carried projects are written once at creation and edited afterwards on the Note profile.~~ *Superseded Dec 2026 (Addendum 14):* carried projects fill Compose's **Project** row and can be edited there.

## Capture layout rule (overflow fix)
The composer never shrinks below its own content (`flex: 1 0 auto`; textarea min-height `max(160px, 35dvh)`). When Recognized cards grow, the Capture scroll column scrolls — the textarea never overlaps the cards.

---

# Addendum 10 — Person / Tag / Collection profile refresh + ‹ Back (Nov 2026)

*Approved from rendered mocks (sparse and heavy cases). Supersedes the trio's tab-row layout and the Notes tab's group-by-Type presentation.*

## ‹ Back — every entity profile
Note, Task, Project, Domain, Person, Tag, Collection: a small sage `‹ Back` above the ID line. History-based (returns to wherever you came from in the app); opened cold from a link, it goes Home. It is history, not hierarchy — breadcrumbs still show hierarchy.

## Connections replace the tab row
The five relation tabs move to the right rail as **Connections** (label + count). Zero counts render muted but stay clickable — the "empty tabs shown, never hidden" rule holds. The main column shows the selected connection's list. On mobile (rail flows below content) Connections render as a horizontally scrolling chip row under the header instead.

## Header
`‹ Back` · ID line `PSN-87 · PERSON` · title · italic **summary line**: `{count} {noun}` (noun = the plural Type when every note shares one Type — "2 teachings" — else "notes") · `since Mon YYYY` (large only) · `most recent Mon D, YYYY`. Collection's unset Type shows a dashed **+ Type** ghost pill (was a "No type" value pill). Log shows dates only.

## Notes — one layout, two densities
Notes are **never grouped by Type** any more (a multi-Type note appeared once per group). Each note appears once, newest first, wearing all its Types as pills, with its date and a domain-colored edge.
- **≤ 8 notes (small):** domain pills + "Often with" pills, then 2-column cards (Collections: numbered rows).
- **> 8 notes (large):** metric tiles — **Notes** (+ since) · **Most recent activity** (date + that note's title, linked) · **Mostly** (top Type, n of N) · **Often with** — then domain pills with counts, **Type filter chips** (All + each Type, by-type counts), **search** (title, live; combines with the Type filter), and compact rows **grouped by year**. First 25, then **Show all N** (filters/search always show every match).
- **Often with:** the top 3 Tags/People that share notes with this record (self excluded), with counts, each linking to its profile. Names resolve lazily (only those 3 pages fetched). Hidden when there are none.
- **Collections** number their notes with **#1 = the oldest** (stable under filters) but list **newest first**.
- Most recent activity is notes-based (Date, falling back to created time).

---

# Addendum 11 — Header roles: properties vs. navigation vs. actions (Nov 2026)

*From Nita's Project-profile feedback: status pills, tabs and action buttons all wore the same sage box and read as one kind of thing. Approved from a before/after mock.* Three kinds of control, three looks — app-wide:
- **Properties (editable values)** — outlined cream pill with `▾` (`.pf-pill--value[data-pfe-action]`). Project/Task **Status** carries a colored dot (in progress amber, done green, paused clay, not started grey). An unset **Priority** is a dashed **+ Priority** ghost, never a "No priority" value. Read-only value pills keep the sage fill.
- **Navigation (tabs)** — underlined text + count, no box (Project's Tasks/Notes, the Domain reference shelf). The panel's repeated "TASKS 4" heading is hidden under a tab bar.
- **Actions** — ride the tab line, right-aligned, only on the tab they act on: one solid primary button (**+ New Task**) and secondary actions as text links (**Select**). The select-mode bulk bar drops to its own row under the tab line. **Domain's Work and Inbox/Admin** sections follow the same rule with the section heading in the tab line's place (Select + **+ New Project**; **+ New Task**). Domain's Notes tab keeps its by-Type grouping (Nita's call).

---

# Addendum 12 — Capture refresh (Nov 2026)

*Its own sealed-Capture slice, approved from mocks. Grammar, parsing and save logic unchanged.*
- **Save to Inbox** is Capture's one solid (olive) primary button.
- **Voice / Photo mode switch removed** until either is wired; panels and `state.mode` stay for later.
- **Shorthand keys:** the hint line is now a row of tappable keys (`# @ ! % / +`, labeled on ≥768px). Each inserts its symbol at the caret (padding a space if it would glue to a word) without dropping focus. `+` prefixes the current line once (the task marker is line-start grammar).
- **Note / Task** is an outlined pill; **Task** goes solid olive.
- **Suggestions strip:** autocomplete moved from a dropdown under the caret (it covered the line being typed) to a horizontal chip strip just above Save; the first match is highlighted; picking keeps the keyboard open.
- **Palette:** domain badges use the design system's domain fill/text (were off-palette hues); a recognized card's left edge takes its domain's color once a domain is recognized.
- **Desktop:** content sits in a centered ~720px column.
- **Instruction coloring (built, own slice):** as you type, the instructions themselves change color — `/type`, `[title]`, `#tag`, `@person`, `!project`, `%domain` and the task `+` — **never the note's own words**. Shown as a **highlighter fill** behind the instruction (text stays dark; chosen Nov 2026 for contrast over colored text): **green `#D9E5BA`** = recognized (matches something that exists); **amber `#F4DDAE`** = will be created on save, a near-miss ("did you mean"), or an unknown domain. A token still being typed stays uncolored until it resolves. Mechanism: a pixel-aligned backdrop under a transparent-text textarea (caret, selection and typing stay native); if the backdrop fails, Capture falls back to plain text.

---

# Addendum 13 — Column layouts in note bodies (Nov 2026)

*Bug from Nita: older notes (e.g. 1–2-year-old Dreams from Home's "On this day") showed only "(column list)" — their text lives inside a Notion column layout (column_list → column → blocks), and bodies were read one level deep.*
- **Note & Task profiles** expand column layouts: columns render side by side (stacked on mobile); every line inside is editable/toggleable/deletable like a top-level line (lookups search inside columns). The layout itself isn't deletable here, and "+ add a line" appends at the top level. One level deep — a column layout nested inside a column keeps its labeled fallback.
- **Body text** used by Find search and Inbox snippets reads through column layouts too.
- **Compose** still can't edit column layouts. It never touches blocks it didn't load, so the content is safe; when a note has such content, Compose shows a notice linking back to the note page instead of looking empty.

---

# Addendum 14 — Polish Batch A + B (Dec 2026)

*From Nita's usage tickets; built one slice per PR (#96–#98, #100–#104), each merged and verified live before the next. No schema change.*

## Delete pill
- **Look:** a pill labeled **"Delete"**, solid brick fill — tokens `--danger-fill` `#8E3B2C`, `--danger-fill-hover` `#7A3125`, `--danger-text` `#F6F2E9` in `:root` — pill radius (*square, `--radius-sm`, since Addendum 16*). A solid dark fill on purpose, so it can never be read as a pastel Domain chip (SM terracotta / MTS pink). One reusable renderer: `renderDeletePill(deleteKey, small)`.
- **Where:** right end of the **Note profile**'s value-pill row, and (small, card-pill scale) beside each **Weekly Review mini-inbox** note's status select. Task/Project profiles can adopt it later.
- **Behavior:** tap → Notion trash (`PATCH archived:true`), **no confirm** (matches Inbox / Today delete), then an **Undo** toast for 6s (`archived:false`). From the Note profile it then goes Back like ‹ Back (cold open → Home); the toast lives in an **app-level slot on `<body>`** so it survives the navigation, and Undo reopens the note. Find's cached index and the Weekly Review base drop the note; the Inbox count refreshes.

## Toasts and Undo bars are pinned to the screen
Every toast and Undo bar is `position: fixed` at the bottom of the window — Inbox included (`.tg-toast` / `.tg-snackbar`). An open Inbox bin on desktop grows to the full height of its cards, so a bar pinned to the view landed off-screen (the "no Undo after delete" bug).

## Dates — one formatter, year-aware
- One helper, `formatDate(value, { year: 'always' | 'auto' | 'never' })`, one month list. Date-only `YYYY-MM-DD` parsed from its parts (never `new Date(iso)`); timestamps and `Date` objects read in local time.
- **Profile date fields always show the year** ("May 4, 2024", "Dec 6, 2026"): every editable date row on Note / Task / Project, the Project contextual date row, the Compose Date row.
- **Dense rows and cards show the year only when it isn't the current year:** Inbox rows, task/project cards, Today board + calendar, Find, Weekly Review lists, Person/Tag/Collection note rows. `formatDateShort` = `'auto'`. Home's On This Day always shows the year.

## Trailing add pill (amends "Ghost-field frame")
- Every **multi-value** relation row ends with a dashed **`+`** pill once populated; empty rows keep the `+ {Field}` ghost. Both open the same picker as the per-pill caret, which stays for change/remove.
- One helper: `renderMultiRel(members, toPill, fieldLabel, editKey)` (+ `renderAddPill`). Applies to Note (People, Tags, Collections, Project, Resources), Task (People), Project (People, Collections), Compose (Tags, People, Collections, Project).
- **Single-value** relations (Domain everywhere, a Task's Project) are unchanged — no add pill.

## Creating Collections and Projects from pickers
- **Collections are creatable** from every Collections picker (Note, Project, Compose) — title only; Type stays unset for the Collection profile's `+ Type`.
- **A project created from another record** (Inbox project picker, a Note's Project picker, Compose) starts **Not Started** and **takes that record's Domain when it has one** (Nita, Dec 2026: "If the note already has a domain, yes"). No Domain → none, and the Inbox's "Projects needing a domain" net catches it. One helper: `projectCreateExtras(sourceDomainId)`.

## Compose Details strip
Now **Type · Domain · Date · Tags · People · Collections · Project** (amends Addendum 7). Collections and Project use the same picker pattern: staged on an unsaved note and written in the create call, written immediately once saved. Capture hand-off projects land in the Project row (amends Addendum 9). Typing in any Compose picker's filter narrows the list and offers Create.

## Inbox keeps your place
- Leaving the Inbox for a profile remembers the open bin, its card order and both scroll positions; **‹ Back restores them** after a fresh data load. Cards that left the bin meanwhile drop out; an emptied bin falls back to the bins view.
- **The Inbox rail item (and the mobile Inbox pill) always starts fresh** — including when clicked while already inside a bin.

## Weekly Review typing survives save and repaint
Unsaved text in the 11 Reflect/Plan boxes is held as a per-box draft, so a save, toast, toggle or undo never blanks or reverts it. Drafts clear on save (only what that save wrote) and on any week change.

# Addendum 15 — Polish Batch C (Dec 2026)

*Mocked first on a design canvas and approved by Nita, then built one slice per PR (#106–#108), each merged and verified live. No schema change.*

## Inbox review queue (Notes bins)
- An open **Notes** bin has a **List / Review** switch beside its name. **List is the default; the last choice is remembered** (`localStorage` `renitaos.inboxView`). Tasks bins have no switch.
- **Review** shows one note at a time: date, handle, serif title, the **full body**, the same Type / People / Domain / Tag pills as the List card (one shared builder, `noteCardParts(card)` — same popovers, same writes), a progress bar, **‹ Prev / "N of M" / Next ›**, and ← / → keys.
- **Open the note** from a deeper-sage strip down the card's **right edge** (`#D3DBB7`, hover `#C5CFA4`) with the caret centred top to bottom — the Review card's version of the List card's caret. No text link. The card never clips, so pill popovers still open past its edge.
- **Delete** (brick pill, Addendum 14) and **File & Next** (dark olive) sit at the right of the pill row. File & Next is the same Status write Refresh makes (Inbox → processed), for this note only, and needs the same **Type + Tag**; until then it's disabled with a hint. After filing or deleting, the next note shows; **Undo** puts the note back in its place in the queue.
- **Select** (bulk) is hidden in Review — bulk work belongs to List. *Amended Dec 2026 (Addendum 16):* Select now shows in Review and switches to the list.
- ‹ Back from the note page returns to **the same note** in Review (extends "Inbox keeps your place").

## Weekly Review day panel
- **Calendar — this week** (Act 1) is a row of tappable days. Each keeps its event chips and adds **"N done · N notes"** (two lines on phone).
- Tapping a day rings it (olive keyline) and opens a panel **below the grid**: **Calendar** (all-day first, then by time) · **Completed** (tasks whose Completed date is that day, with domain chip) · **Was due** (open tasks due that day, marked *open*; heading reads **Due** for today and later) · **Notes captured** (notes whose Date is that day, with handle).
- ‹ › step through that week's days (stopping at Sunday / Saturday); × or tapping the same day closes it; changing week clears it. Tasks and notes link to their pages, and ‹ Back returns to the panel on the same day.
- Built only from data the page already loads — no extra Notion calls. A failed calendar still shows tasks and notes. The two next-weeks calendars in Act 3 (Plan) are unchanged.

# Addendum 16 — Filing from the Inbox (Dec 2026)

*From the Inbox "File to Project" build brief (Dec 19 2026). Built one slice per PR — **F1** shared project picker (#99), **F2** File on a single card (#110–#114), **F3** bulk (#115–#117) — each merged and verified live before the next. No schema change.*

## The core rule — filing = processed
Filing a record links it to a project **and** takes it out of the Inbox, in one action. There is no "link but keep in Inbox" variant.

| Record | Project relation | Status |
|---|---|---|
| **Note** | **Append** the project (`addRelationMember`) — projects it already had stay | Inbox → **Active** |
| **Task** | **Replace** the project (`setRelationSingle`) — a task has one project | Inbox → **Not Started** |

- Status values come from `resolveOptionValue` (`CONFIG.NOTE_STATUS_PROCESSED` / `TASK_STATUS_PROCESSED`), never literals; the relation is found by type + target database, never by its emoji name.
- Order: relation first, then Status. If the Status write fails, the card stays in the Inbox, linked, with a toast ("Linked to X but still in Inbox"). If the relation write fails, nothing changed ("Could not file to X. Nothing changed.").
- **Undo** (6s bar) reverses each filed record from a snapshot taken before the write: a Note loses only the project this filing added; a Task gets its previous project back (or none); Status returns to Inbox. A project **created** while filing is kept.

## File on a card
- Every List card (Notes and Tasks) has a **File** button at the **right end of the card**, in the status column, lined up on the same right edge on every card. Hidden in Select mode. On mobile it sits in the card's pill flow.
- **Look:** *(amended Dec 2026, Addendum 19: ready = filled dark olive, not ready = outlined lighter olive)* square (`--radius-sm`), folder-arrow icon + "File", filled. **The fill shows readiness** — dark olive (`--text`) when the card would clear on Refresh, light sage-olive (`#8E9979`) when it wouldn't (Notes: Type + Tag; Tasks: Project + Due). It replaces the old corner check. File works either way — readiness is only a signal.
- Filing slides the card out; the bin count and rail count drop; an emptied bin falls back to the bins view, and Undo reopens it with the card back in its place.
- **Review mode** keeps **File & Next** (the Refresh status write, not a project filing — Addendum 15) in the same square dark-olive style, light when the note isn't ready; Delete beside it is the same height. *(Superseded Dec 20 2026: Review uses the List card's File button and the File panel — Addendum 17.)*

## The project picker (one picker, every File entry point)
- *(Notes now file through the File panel — Home · Domain · Revisit — Addendum 17; tasks keep this picker, which gains a **Status** row and **Keep current project** — Addendum 19, D3.)*
- `renderProjectPicker({ anchorEl, sourceDomainId, onPick, onClose })`. **Desktop (≥ 768px):** a popover anchored under the button; it always opens downward and scrolls itself into view (the view adds bottom room while it's open). **Mobile:** a bottom sheet via `openSheet` (below).
- Lists open projects only — **Status ≠ Done and not Archived** — grouped by Domain with domain chips and status; typing filters with the same match ranking as Find.
- **Recent** (top, up to 3): the last projects written through the shared relation helpers anywhere in the app (`localStorage` `renitaos.recentProjects`, 10 kept, newest first); with no history, the most recently edited projects. Capture-time links don't feed it (Capture is sealed).
- **Create** row when the query doesn't exactly match a project's name: the new project starts **Not Started** and takes the source Domain (`projectCreateExtras`, Addendum 14) — for a single card, its Domain; for a bulk filing, the Domain **only when every selected record shares one**, otherwise none, and "Projects needing a domain" catches it.
- Keyboard: ↑/↓ highlight, Enter picks, Esc closes; the File button shows a ring while its picker is open.

## Bulk filing (Select mode)
- The bulk row beside Select/Done reads **Notes: Project · Tag · Status · Delete**, **Tasks: Project · Status · Delete**. **Project** is the filing action — the same picker and the same per-record rule — styled like its row-mates (Nita's call over the brief's filled "File to project"; one button, not two). It replaced Tasks' old bulk Project, which set the relation only and left tasks in the Inbox.
- Writes run **one record at a time**. While they run, the bar at the bottom reads **"Filing 2 of 3 to X…"** with a spinner (single card: "Filing to X…"; Undo: "Undoing…"), then becomes the Undo bar: **"N filed to X · Undo"**.
- **Partial failure:** "**k of N filed to X · Undo**"; the cards that failed stay **selected**, still in Select mode, so retrying is one tap. Full success exits Select mode.
- Undo reverses every record that succeeded and puts each card back in its own position; if one undo write fails the rest still go through and a toast says how many stayed filed.
- **Every bulk action that changes records has Undo** (F-fix1, Dec 2026): Status, Tag, Project (filing) and Delete. Each snapshots the field it changes (Status; the Tags relation; Projects + Status), writes one record at a time with the progress bar, then puts **"N set to {Status} · Undo" / "N tagged #{tag} · Undo" / "N filed to {Project} · Undo" / "N deleted · Undo"** (or "k of N …") in the **app-level Undo slot** (the Delete pill's, Addendum 14) for 6s, after Select mode has exited, so no repaint can wipe it. Undo restores every record that succeeded, one at a time: Tag removes only the tag it added; cards come back in their original places, and an emptied bin reopens. Undo still works after leaving the Inbox. Bulk Tag now writes through `addRelationMember`.
- **Select shows in Review mode too** (amends Addendum 15): tapping it switches to the list with checkboxes; Done returns to Review.

## Bottom sheet — `openSheet(contentEl, { onDismiss })`
The app's one bottom-sheet pattern: a dimmed scrim (not black) + a sheet that slides up with a grab handle; tapping the scrim dismisses; the page behind is scroll-locked (`html`, `body` and `#content`) and restored on close. First used by the mobile project picker; it's the building block for the parked **Capture bottom sheet** (Roadmap).

## Square buttons
Nita prefers square buttons: the File buttons, File & Next and the **Delete pill** now use `--radius-sm` (amends Addendum 14's "pill radius" — the brick fill and tokens are unchanged).

# Addendum 17 — Revisit (Dec 2026)

*From the Revisit build brief (Dec 19 2026). Built one slice per PR, each merged and verified live before the next (all four live-verified Dec 20 2026): **R1** Note profile Revisit row (#120), **R2** File panel (#121, follow-up #122), Review-mode File (#123), **R3** Home Revisit act (#124–#126), **R4** Weekly Review safety net (#127, fix #128; Act 1 switcher #130). One schema addition: Notes `Revisit` (Date) — Backend Notes §2. Where this addendum and the brief disagree, this addendum wins (Nita's live changes are marked).*

## The model — two questions when filing
Filing a note answers two separate questions: **where it belongs** (its home: a Project, a Collection, or a Domain alone) and **when it should come back** (an optional Revisit date). A filed note leaves the Inbox right away (Status → Active), dated or not.
- **The Inbox never shows Revisit.** The Inbox stays unprocessed-only and organized by Type; a filed note is organized by its home. Permanently out of scope.
- When its date comes, the note shows up in **Revisit on Home** (and, if not handled there, in the **Weekly Review**). It stays until handled.
- **Handled** = its Revisit date is pushed to a new date or cleared by filing it on Home, or the note is deleted (archived). There's no extra flag or status (Backend Notes §5).
- Notes only. Tasks have no Revisit; Capture can't set it (sealed).

## Dates — the Sunday rule
- Presets land on a **week start (Sunday)**, so a returning note opens a full Sun–Sat week that week's Weekly Review catches: **Next week** = the next Sunday (today a Sunday → +7); **Next month** / **Pick month** = the **first Sunday** of that month. **Pick date** may store any day.
- Display: "**Week of Nov 7, 2027**" for a Sunday, a plain date otherwise (`revisitDates.label`); the confirm line reads "Comes back the week of …" (a non-Sunday adds "(week of …)").
- Local `YYYY-MM-DD` throughout via the `revisitDates` module; week start is the shared `WEEK_START_DAY = 0`. Never `toISOString`. Pick month opens on the first year with a month still ahead; past months are disabled.

## Note profile — Revisit row (R1)
In the Dates section, after Date. Empty: the dashed "**+ Revisit**" ghost. Set: "Week of …" (tap to change) and a clear ×. The popover: Next week · Next month (each with its date) · Pick month › · Pick date ›, then a confirm line and **Set**. Writes one date with an Undo toast ("Revisit set · week of …" / "Revisit cleared"). The row hides when Notes has no Revisit property.

## The File panel (R2) — notes
Notes file through one panel (tasks keep the project-only picker, Addendum 16): `renderFilePanel(opts)`, a popover on desktop and a bottom sheet on mobile.
- **Home:** a segmented switch **Project · Collection · Domain**. Project and Collection each list with Recent, search and Create (Collections Recent: `localStorage` `renitaos.recentCollections`). **Domain** files to a domain only, no project or collection (renamed from the brief's "None" — Nita, Dec 20).
- **Domain:** the six chips, pre-filled from the note. Required for Domain; optional for Collection; for Project it's a read-only hint from the project.
- **Revisit** (optional): None · Next week · Next month · Pick month · Pick date, with the confirm line.
- **Write order:** home relation (append) → Domain if changed → Revisit if set → **Status Active last**. A failure part-way rolls back what landed ("Could not file to X. Nothing changed."). Undo reverses only what landed, last first.
- Toast: "Filed to X · back week of Nov 7, 2027".
- **Inbox note cards drop "Set Domain"** (the panel sets it); a domain the note already has still shows and stays tappable.
- **Review mode** uses the same **File** button as the List card (amends Addendum 15/16's File & Next — Nita, Dec 20): it opens the File panel; filing shows the next note; Undo returns to the same note at its position. File stays enabled with the light fill when the note isn't ready.

## Home — the Revisit act (R3)
**Named exception to Addendum 8's read-only rule (approved Dec 19):** Home writes nothing *except inside the Revisit act*. Every other Home band stays read-only.
- **Query:** notes with `Revisit ≤ today` (local). Placement: act **1**, before Needs attention; subtitle "notes you set aside for now". Hides when nothing is due. No new metric tile.
- **One flat list, oldest-due first — no group headers** (Nita, Dec 20; replaces the brief's grouping by home). Each card (sage `#E7ECD6`): a date spine "Back / Week of …", the serif title (opens the Note profile) + handle, and the note's **homes as pills** in the Inbox card style: project(s) with the Projects icon, collection(s), then the domain (the note's own, else its project's) in its colors. **Each pill opens that profile.**
- Footer: "{N} more coming back later this month" with a calendar icon (`today < Revisit ≤ end of month`); hides at zero.
- **Actions — Delete · Push · File, on every card** (Nita, Dec 20; replaces the brief's Keep · Push · File-on-Domain-only rows). Each has Undo:
  - **Delete** (brick fill, like the Inbox's) **archives** the note — never a hard delete. For a reminder that needed no action, or a note that's no longer relevant. Undo un-archives.
  - **Push** — the R1 preset popover; writes the new Revisit date.
  - **File** (dark fill) — the File panel **without Revisit options** (Push owns that). In their place, **Target deadline**: on the Project tab it shows the project's current deadline ("Currently …" / "No deadline yet"); a date picked there **sets that project's Target Deadline** ("Sets X's deadline to …"). Hidden for Collection and Domain. Filing from Home leaves Status as is and **clears Revisit**. Undo restores the note's home, its Revisit date and the project's prior deadline. Toast: "Filed to X · deadline Feb 15, 2027".
- **Keep is gone.** Clearing the date without a next step let a returned note fall through the cracks; every returned note now gets a new date, a home (with a project deadline if needed), or is archived.
- Mobile: actions wrap under the title.

## Weekly Review — Revisit · N (R4)
Amends Addendum 4. In Act 1, the **Revisit** tab of the Act 1 switcher (Addendum 4, #130; R4 first shipped it as a stacked section after the Inbox panel), subtitle "came back, still waiting".
- **Current week only.** On past weeks the tab is disabled ("Live — view the current week"), because saved reviews are frozen snapshots and Revisit is live state.
- Rows: notes with `Revisit ≤ today`, oldest first, borderless (WR's row style). Date column = week of return + a muted "N wks ago" / "this week". Content = title (opens the profile) + handle + the same home pills as Home.
- Actions: **Delete · Push**, the same writes and Undo as Home, sized like WR's small Delete pill. No File; the pills and title link out. (The brief's Push · Keep follows R3's change.) Delete here also drops the note from WR's Inbox/Review lists.
- Quiet line: "{N} coming back next week" (next Sunday ≤ Revisit ≤ next Saturday); hides at zero. With nothing due the tab shows "Nothing waiting." (plus that line if any). First 10 rows + "Show all N".
- **Revisit data is re-read on every visit** (`wrLoadRevisit`), while the rest of WR's data still loads once per session. Typed reflection drafts survive the repaint.

---

# Addendum 18 — Pinned (Dec 2026)

*From the Pinned + Review Tab build brief (Dec 20 2026). Built one slice per PR, each merged and checked live before the next: **P1** Pin / Unpin on the Note and Collection profiles (#145), **P2** Weekly Review Review tab (#146), **P3** Home Pinned strip (#147). Schema: `Pinned` (Checkbox) + `Pinned On` (Date) on Notes and Collections — Backend Notes §2. Name settled by Nita Dec 20 from her office corkboard ("things I don't want to forget or get lost on my desk"); considered and dropped: Selah, Nightstand, Shelf, Board, Pinboard.*

## The model
- **Pinned** is a small, deliberate set of **Notes and Collections** Nita is still chewing on ("open in mind"). It stays week to week until she unpins it.
- **Independent of Status:** an Active or Closed note can be pinned.
- **Not Revisit.** Revisit is *time* (bring it back later); Pinned is *attention* (keep it close now).
- **Age, no reminders.** Each pinned item shows how long it's been pinned ("today" · "4 days" · "3 wks" · "2 mos", `pinAgeLabel`), from `Pinned On`.
- **Soft limit:** pinning when 7+ items are already pinned still pins; the toast adds "· your Pinned list is getting full". Never blocks.
- Properties are found by type + keyword "pinned" (checkbox / date). Every write has Undo in the app-level toast slot.

## Pin / Unpin on profiles (P1)
- A **Pin** toggle in the title row of the Note and Collection profiles — an outlined action (Home Revisit's button shape), never a property pill. Pinned: filled, "**Pinned · 3 wks** ⌄". On phone it sits under the title.
- **Pin** writes `Pinned = true` + `Pinned On = today`. Toast "Pinned · Undo".
- **Unpin** opens a small menu: **Unpin** (clears both) · **Unpin and close** (also Status → Closed) · **Unpin and revisit later** (clears both, then opens R1's Revisit popover; setting a date folds into one Undo that re-pins and clears the date). Close and revisit are **Notes only**: Collections have no Status-close rule or Revisit property. Close is hidden on a note that's already Closed.
- **A Collection replaces its notes:** pinning a Collection that holds pinned notes asks "Replace {n} pinned notes from this collection?" — **Replace** (default focus; unpins those notes) / **Keep both**. Undo re-pins those notes with their original `Pinned On`.

## Weekly Review — Review tab (P2)
Amends Addendum 4.
- **Week scope (the pile-up fix):** Review → Notes lists Active notes **created or edited within the viewed week** (Sun 00:00 → Sat 23:59, local; `created_time` or `last_edited_time` in the window). Older Active notes stay findable everywhere else. Review → Tasks is unchanged.
- **Pinned group** at the top, **current week only** (live state, like Revisit): pinned Notes and Collections, oldest pinned first. Borderless rows: age · a "Collection" label for collections · title + handle (opens the profile) · the note's Revisit line if set · actions **Unpin** (P1's menu) · **Revisit** (R1 popover; Notes only, stays pinned). A pinned note never also shows in the week list. Empty → the group hides.
- In WR, **Unpin and revisit later** opens the Revisit popover first and saves the unpin and the date together on **Set**, so the row keeps its anchor until a date is chosen. One Undo restores both.
- **Pin** (outlined, with the pin icon) on this week's Review → Notes rows. Pinning moves the row up into Pinned. Shown on the **current week only** (confirmed with Nita Dec 21).
- Switch count: "**Review N · M pinned**" (notes track; M omitted at zero).
- **Past weeks:** no Pinned group and no Pin button; the list shows that week's scoped notes, pinned ones included.
- Pinned data is re-read on every visit (`wrLoadPinned`), like Revisit.

## Home — Pinned strip (P3)
Amends Addendum 8.
- A quiet strip **below the metric tiles and domain strip, above the numbered acts**: label **PINNED**, then up to **7** compact items (the database's icon · title · age), oldest pinned first; "+N more" past 7. Wraps on desktop, stacks on phone.
- **Navigation only:** tapping opens the profile, where pin and unpin happen. Home's read-only rule holds.
- Hidden when nothing is pinned. Doesn't affect All quiet (pinned items aren't "needs attention").

## Out of scope (later)
Pin from Find rows (with Find select / shared `bulkSelect`); bulk pin (with WR select); the Collection Story view (January); Home's "Start a collection?" suggestion on emerging themes.

---

# Addendum 19 — Polish Batch D: Inbox (Dec 2026)

*From the Polish Batch D (Inbox) brief. Built one slice per PR, each merged and verified live before the next (all live-verified Dec 20–21 2026): **D1** domainless-project rows open the project (#134), **D2** deselect in Select mode (#136), **D3** task status set in the File panel (#137, follow-up #138), **D4** quick-create (#139) with the Dream day-merge (#140) and the shortcut grammar in three slices (#141–#143). No schema change. Where this addendum and the brief disagree, this addendum wins.*

## Projects needing a Domain — rows open the project (D1)
- The **whole row navigates** to the project profile (the dense-row convention); hover, focus ring, and Enter/Space match other navigable rows.
- **"+ Domain"** keeps its own hit area: it and its picker are excluded from row navigation (the same pattern as the card checkbox and File).
- **Back** returns to the same Inbox place. The A4 return state (Addendum 14) now covers the bins view too, not only an open bin.

## Select mode — tap to deselect (D2; amends Addendum 3 "Inbox — open-bin view" and Addendum 16)
- In Select mode, a tap **anywhere on a card** toggles it, so tapping a selected card deselects it. Chips, their popovers and the open caret keep their own behavior. Outside Select mode a card tap never selects.
- Selected cards carry a **dark olive ring**.
- **Select all · Deselect all** are text links beside "N selected", scoped to the **open bin**. Select all shows until every card is selected; Deselect all shows whenever one or more is (Nita's call), so part-way both show.
- **At 0 selected** the bulk actions stay visible and enabled (no disabled buttons). They answer "Select at least one" and write nothing; Select mode stays on and Done exits.

## Task status lives in the File panel (D3; amends Addendum 3 and Addendum 16)
- **Inbox task cards have no status control** (no pill, no ghost). The right column holds only **File** (plus the › caret). Bulk Status in the Select row is unchanged.
- The task **File panel** (the project picker) gains a **Status** row: **Not Started** (default) · In Progress · Paused. The status chosen is the one the task leaves the Inbox with, in the same one tap. Write order stays relation first, then Status through `resolveOptionValue`. Undo bar: "Filed to dWELL 2027 · Not Started · Undo".
- **Keep current project** is the first option when the task already has a project (e.g. its domain's Inbox/Admin catch-all). Keep plus a status is a **status-only filing**: no relation write, the card leaves, Undo puts Status Inbox back. Hidden while searching and for a task with no project.
- Bulk File has no Status row; the notes File panel (Addendum 17) is unchanged.

## File button — ready = filled, not ready = outlined (#138; amends Addendum 16 "File on a card")
- **Ready** (note: Type + Tag; task: Project + Due) → filled dark olive `#2A3408`, cream text, hover `#3A4410`.
- **Not ready** → outlined: 1px `#8E9979` border, lighter olive text, transparent fill, hover `#F1F0E4`.
- Both carry a 1px border so they're the same size; Review's File matches Delete's height. One shared button: Inbox note and task cards and Review.

## Quick-create — + New Note / + New Task (D4)
- **Header button:** on the Inbox only, the header's Capture slot follows the Notes/Tasks track and reads **+ New Note** or **+ New Task**, at Capture's size and fill. **Named exception** to "the Capture button is one treatment app-wide" (Addendum 3).
- **Capture moves into the nav** so it's never lost on the Inbox: a **Capture** item in the desktop rail and the mobile bottom bar on every screen (amends Addendum 5's rail set). It's added from `index.html`; `js/navRail.js` and `css/nav-rail.css` are untouched, so Capture stays sealed.
- **The panel:** a centered **480px panel over a scrim** on desktop, an `openSheet` bottom sheet on mobile (Addendum 16). Esc or a scrim tap cancels; the title is focused on open.
  - **New Note:** Title (optional) · Type chips (schema order) · the six Domain chips · Home (Project · Collection, the File panel's switch and list, no None; tapping the chosen row clears it; inline Create) · Body (4 lines growing to 8; each line a paragraph block) · Tags · People · Revisit presets.
  - **New Task:** Title (required) · Project, or a Domain that sends it to that domain's Inbox/Admin · Due date · Priority · People.
- **Save follows the filing rule** (Addendum 16/17), and the Save button's label says in advance where the record goes ("File to X" / "Add to X" / "Add to Inbox"; "Add a title" while a task has none):
  - A note with a Project or Collection, or a Domain plus a Revisit → **Active**, "Note filed to X".
  - A task with a real project → **Not Started**, "Task added to X".
  - Anything else → **Inbox**, in its bin, counts updated, "Added to Inbox".
  - Every toast has **Undo**, which archives the new record.
- **One create call** with every property. Notes get Date = today and no icon; tasks get their icon from the shared create helper. **Auto-title** uses the Capture cascade (Backend §11): `{PREFIX} | first five words…`, Dream `DRM | MMDDYY`, a typed title keeps its Type prefix (not doubled), untyped = snippet.
- **Open full ↗** saves, then opens Compose (note) or the Task profile.
- A failed save keeps the panel open with the error; nothing is created.

## Dream day-merge in the panel (Backend §12)
- A note whose Type includes **Dream** first looks for today's Dream (same Dream option, same local Date, not archived). Found → it's **appended to**, never duplicated: a real Notion `divider` block, then the body paragraphs, in Capture's block shape.
- The panel's Project / Collection / Domain / Tags / People are **added** (read-modify-write, no removals, no duplicates); a select Domain is filled only when empty. Revisit is written only if the note has none. Status is left alone unless a home was chosen (→ Active). The title never changes and a typed title is ignored, as in Capture.
- Toast "Added to {Mon D} Dream · Undo". **Undo** archives only the appended blocks, removes only the relations it added and restores a Revisit/Status it set — it **never archives the existing note**. A part-way failure rolls back what landed.

## Shortcut grammar — `js/grammar.js`
The app-side twin of Capture's grammar, in one shared module (`window.RenitaGrammar`, a classic script loaded after `js/navRail.js`). Capture keeps its own (`js/parse.js`), sealed; the rules are **reimplemented from it, not imported**.
- **Rules:**
  - `/type` — exact Type names only (multi-word included); an unknown `/word` stays plain text. Notes can take several.
  - `#tag` and `@person` — lookup with near-match and create-on-confirm. **`@person` removes only the "@"**; the name stays in the sentence, as in Capture.
  - `%domain` — one of the six codes, never created.
  - `!project` — open projects (no Inbox/Admin catch-alls); sets the Home (Note) or Project (Task); a later one replaces an earlier one.
- **Where:** New Note Title + Body (all five); New Task Title (`!project` only).
- **Token boundary:** a symbol counts only at the start of the text or after whitespace ("Great!" is prose). A token ends at whitespace or `. , ; : ! ?`. Multi-word values follow Capture: the longest exact known name wins; a typed run that still starts a known name stays one token; an unknown value stops at its first word (so "!Alpha lanch" reads as "!Alpha").
- **Coloring:** Capture's highlighter (Addendum 12) — **green `#D9E5BA`** recognized, **amber `#F4DDAE`** near-miss / will be created / invalid domain — via a backdrop under the field. For an `<input>`, the backdrop's geometry comes from its border widths (Chromium's `clientLeft`/`clientWidth` on inputs already exclude padding).
- **Suggestion strip** under the field while typing (Capture's strip): up to 6, starts-with then contains; ↑/↓ + Enter or a tap picks, setting the full name; focus stays in the field. Esc closes the strip first, then the panel.
- **Committing:** a token commits when the caret leaves it (space, punctuation, line break, a tap elsewhere, leaving the field, or Save). `#Prayer` + space waits while a longer "Prayer Team" is possible. A committed token becomes a **chip in its field** (green; amber "new" for one to be created) and leaves the text — plus one following space, or its whole line if it stood alone. × on a chip removes it.
- **Amber rows** under the field: "Did you mean #Youth?" (Use · New instead) first, else "No tag called “X”." with **Create #X**; `%` offers the six codes. Create only marks the chip **new**: the Tag / Person is created on **Save** (`pfeCreateAndLink`), a new project through the picker's create (Not Started, the picked Domain; the Domain chips stay, "for the new project"). Cancelling creates nothing. Undoing the note does **not** archive a record created on its Save.
- **Unresolved** amber tokens are saved as plain text; nothing unconfirmed is created. Doubled spaces and spaces before punctuation left by removed tokens are collapsed, as Capture does.
- The type and relation fields keep working by hand: every shortcut has a button or list beside it.

---

# Addendum 20 — Overview (Dec 2026)

*From the Overview Build Brief (Dec 20 2026; its text lives only in the build thread, not in the repo). Built one slice per PR, each merged and checked live before the next: **O1** (#149), **O2** (#150), **O3** (#151), live-data revision (#152), **O4** reflection + polish 1–13 (#153), tuning 14–21 (#154), polish 19–24 (#159), limited-data lede (#160), "reflective" includes Study (#161). **Written from the code on `main` at `c65ad19`** (stamp `2026-12-24-ov-reflective-study`). Where this addendum and the brief disagree, this addendum wins. Tag grouping (themes) is in Addendum 21.*

## Role — the story of a period
Overview tells *what a stretch of time was about*: a lede sentence, a theme river, pins on the river, and up to six chapter cards. **Rules only, no AI.** It reads Find's cached index (`getFindIndex`), local dates only. It writes nothing except the closing reflection note (below).
- **Boundary with Home:** Home asks *what needs attention lately* (rolling 14 days, Addendum 8). Overview asks *what a calendar period was about*, looking back. Neither borrows the other's flags.
- **Rail:** desktop rail, just before Weekly Review (Weekly Review stays last). On mobile it is reached from the **Overview** link in Home's and Weekly Review's title rows.

## Periods
- **Week · Month · Quarter · Year** — calendar periods; weeks run Sun–Sat. Week shows seven stacked day bars instead of a river.
- The current period reads "**so far**". Its comparison is clipped to the same number of days, and the axis ends today.

## Compare
- Modes: **Previous · Same period last year · Pick… · Off**.
- **Limited data:** when the comparison holds **fewer than 10%** of the shown period's notes (`ovThinCompare`), Overview stops comparing:
  - The lede drops fuller / quieter / busy / lighter and uses the solo form (see Lede).
  - **Grew** falls back to the top theme, **Faded** is hidden, and the totals say "limited data".
  - The same rule applies inside Focus.

## Thresholds
Every count floor is written for a **Quarter** and scaled by period: week ×0.25, month ×0.5, quarter ×1, year ×2, rounded, **minimum 2** (`ovScaled`).

## Lede
- **Tone vs the comparison:** "fuller" / "quieter" needs a **≥15% change AND ≥3 notes**; "busy" / "lighter" needs **≥15% AND ≥2 tasks**; otherwise "steady".
- **"Reflective"** = notes typed **Reflection, Prayer, Teaching or Study** (`OV_REFLECTIVE_TYPES`). "More reflective" fires when the reflective share is up **≥5 points**.
- **Solo lede** (limited data, Off, or nothing to compare): "{period} — a [reflective] {noun}[,] led by {X}". "Reflective" here means **≥50%** reflective types. X = the Grew headline tag ("{tag} led the {period}"), else the top theme.
- **No "#" in lede sentences.** Chips and legends keep it.

## Colors — year-anchored
- Palette `#7C8A55 #C9A86A #8FA3A3 #B98A78 #9C8BA8`. Everything else `#D6D0BD`, untagged `#ECE7DA`, "(general)" `#A39A7C`.
- **Each calendar year's top-5 themes own the palette** in every view of that year. A week uses the year it starts in.
- **Carry-over:** a theme in the top 5 of consecutive years keeps its color; newcomers take the freed colors.
- **Other tags get a preferred spare color** (a hash of the tag id), so they look the same each visit. On an on-screen clash, they take the next free color, resolved in the year's rank order (never view order).

## The river
- Each note is drawn **once**, in its highest-ranked shown theme, else in "everything else". **Untagged** notes get their own band, chip and list.
- **Smoothing is for drawing only:** a rolling average (Month 7 days · Quarter 3 weeks · Year 5 weeks), B-spline curves and a wiggle baseline. Popovers, labels, totals and every card keep the raw counts.
- Scaled to the shown period. The comparison is an outline (top and bottom edges only) over the bands at low opacity, clipped with a fade; its label ("Q3 ↑") is clamped inside the frame.
- Month week labels skip partial weeks shorter than 3 days. Band labels pick their ink by luminance (< 0.25 → cream, else olive) with a halo; long theme names are shortened (`ovShortTagName`) but keep enough words to tell themes apart, else the label is left off.
- **River popover:** "{tag} · {n} notes around {date} ({window})", with "{exact} this week/day" underneath. The window widens if empty.
- **Chip tap:** highlights the band and opens "{tag} · {n} notes this {period} · See notes", plus Focus buttons (Addendum 21).
- **See notes** list: header "{subject} · {period} · {n} notes" with "‹ Back to storyline". The × shows on mobile only. Back, Esc and browser back (pushState) restore the scroll position.

## Pins and the quiet stretch
- At most **Month 3 · Quarter 5 · Year 6** pins (Week has none).
- Priority: project finished / started → theme first used / collection created → busiest stretch → quiet stretch. Pins stay **≥8% of the width** apart; on desktop a pin whose label can't be placed cleanly is dropped.
- The **quiet stretch** is a shaded span, labeled once.
- A pin's name is the prefix-stripped title, else the full title, else "Untitled {kind}".

## Seasons (Year view)
Each quarter is named by its **most distinctive theme**: the highest (quarter share ÷ year share), **minimum 3 notes**, umbrellas excluded (Addendum 21). A season led by a theme that isn't in the river draws as an outlined block.

## The six cards
**Began · Grew · Stayed · Faded · Finished · Connected**, each shown only when its noticer fired. 48px left-aligned graphic, a serif caption of ≤8 words and a sans meta line. Headlines are deduped across cards.

| Card | Floor (Quarter values, scaled) |
|---|---|
| **Began** | ≥3 notes, and the tag's first-ever use falls in the period. Judged by specific tag. |
| **Grew** | Home's formula r = (c+1)/(p+1), strength c×r. Needs c ≥ max(3, scaled 4) and r ≥ 1.5, for every kind. |
| **Stayed** | A tag present in ≥75% of sub-periods with r between 0.67 and 1.5 (steady tags rank first). Pinned items count when pinned ≥7 days within the period. Revisits count when ≥3 came back. |
| **Faded** | Prior ≥6 and current ≤ 0.35 × prior. Hidden on limited data. |
| **Finished** | Projects completed, tasks done, and collections with ≥4 notes that went quiet 21 days (scaled) before the period's end. Shown as a ✓ list (3 rows, then "+N"). |
| **Connected** | A tag pair ≥3 together with 0 in the comparison; a person across ≥2 projects; a tag across ≥2 domains (shown as domain chips). |

Revisits show as a return arrow + count.

## App machinery is left out
Collections and projects named like **Overview Reflection(s)** or **Weekly Review(s)** (`OV_SYSTEM_NAME`, optional handle prefix), notes titled "Overview Reflection —" or "Weekly Review Reflection —", and notes linked to those collections or projects never feed counts, themes, cards or pins. **Tasks** in a Weekly Review project still count as tasks done.

## Closing reflection (O4)
- Prompt "**What do you make of this {period}?**", a textarea and **Save** (filled olive when there is unsaved text, quiet otherwise). The draft survives repaints.
- Save writes a Note titled **"Overview Reflection — {Q4 2026 | December 2026 | Week of Dec 13, 2026 | 2026}"** (a week uses its Sunday). Type Reflection, Domain RCBS, Collection **Overview Reflections**, Date = period end, Status Active. Schema: Backend Notes §12b.
- **Re-save** matches by exact title and replaces the body. **Undo** archives a new note or restores the old body.
- The box pre-fills from the saved note and shows "Saved {date}".

---

# Addendum 21 — Themes: tags grouped under parent tags (Dec 2026)

*From `RenitaOS-Themes-Build-Brief.md` (rev 2) plus Overview polish 19–24. Built so far: **T1** lookup (#155), **T2** Overview counts by theme (#156), polish 19–24 (#159). **Item 23 replaced the brief's grouping rule:** a tag groups under its **direct** parent, not the topmost. Not built yet: **T3** (rail Theme picker, nested-tag breadcrumb, `Theme › Tag` pills) and **T4** (a theme for new tags). Schema: Backend Notes §3a.*

## The rules
1. **Look up, never copy.** A note keeps its specific tag; the app looks up the parent. The app never writes a parent tag onto a note, so moving a tag in Notion moves all its notes.
2. **Group = the tag's direct parent** (`groupOf`). A tag without a parent is its own group, so standalone tags behave as before.
3. **A parent with children heads its own group,** and notes tagged with the parent itself show as "**{group} (general)**" (muted khaki `#A39A7C`).
4. **Umbrellas:** a parent whose children have children is never a group, only a "**Focus on {umbrella}**" link. A leaf directly under an umbrella is its own group; the umbrella's own notes fall into everything else.
5. **One note counts once per group,** even with three tags inside it. A note across two groups counts in both totals but is drawn once.
6. **A missing parent is no parent.** A loop (A ⇄ B) makes each tag its own group. "Untagged" still means no tags at all.

The tree is rebuilt from every Tags page's parent (`buildTagTree`); it works with a half-nested database, and with no parents set Overview is the previous build.

## Overview
- **Five groups** on desktop (mobile shows the top 3), plus everything else and untagged.
- **Began** is judged by specific tag; the other cards work by group. "Led by {tag}" stays the specific tag.
- **40% rule:** a group holding **over 40%** of the period's notes shows its tags instead of itself, only when the period has **≥10 notes**.
- **What's inside:** a group's drill-down (and "everything else") opens with one row per nested tag, largest first, then "{group} only". Tapping a row filters the list. Hidden when nothing is nested.

## Focus
- **Focus** on a chip (a group with tags inside it, everything else, or untagged) opens Overview on just that slice. It lives in the URL (`focus=g:<id>|else|untagged`), with the breadcrumb "All themes › {umbrella} › {name}".
- A Focus view is **notes only**, split by the group's sub-tags plus "(general)"; untagged splits by Type. The lede states the count, and the limited-data rule applies.

## Tag profile
The Notes tab shows the tag's own notes **plus all descendants** (`rpTagSubTags`), with filter chips per direct sub-tag plus "general".

## Not in this build
Home's flags, Weekly Review's tag panel and Find's tag insights keep counting specific tags. The "Needs a theme" list, bulk nesting in the app, and T3/T4 are later (Roadmap).

---

# Addendum 22 — Line breaks & pasting (Dec 2026)

*From the long-paste fix: app editors (#157) and Capture's Save (#158). Rules confirmed by Nita Dec 24 2026. Helpers near `notionRequest` in `index.html`: `splitTextForNotion`, `chunkRichTextForNotion`, `collapseBlankLines`, `appendBlocksInBatches`, `createPageWithBody`, `showSaveFailBar`.*

## Notes, Compose and the New Note panel
- **Each line is its own paragraph block.**
- **Blank lines** (`collapseBlankLines`): one blank line only separates paragraphs (no empty block); **two or more** make one empty paragraph.
- **Enter** = new paragraph; **Shift+Enter** = a soft break inside the block (Note profile and Compose). The New Note panel's body is a plain text box, so there Shift+Enter is the same as Enter.
- **Headings, list items, to-dos, quotes** (and callouts) keep pasted line breaks as soft breaks inside one block.

## Notion's limits
- Any block's text is split into rich-text pieces of **≤2000 characters** (Notion's limit), at a space where possible.
- Writes send **≤100 blocks** per request.
- A failed save keeps the text in the editor with "**Couldn't save. Your text is still here · Retry**".
- Weekly Review and Overview reflections use the same splitting and batching, but not the blank-line rule.

## Capture — the deliberate exception
A **blank line starts a new note** (the core inversion: one paste can hold several captures). Inside one note each line saves as its own paragraph. Capture's box is plain text, so Shift+Enter acts like Enter. Capture's parsing is otherwise unchanged.
