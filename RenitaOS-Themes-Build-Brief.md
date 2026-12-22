# RenitaOS: Themes Build Brief

*Dec 22 2026, revision 2. Written against `main` at `9c8e44d` (build stamp `2026-12-22-ov-tuning-r3`). Function names are the reference; line numbers will have moved.*

## Goal

A note keeps its specific tag (`#Apologetics`). The app looks up that tag's parent (`Theology`) and counts, groups and shows the note under it. Nita never enters both.

This fixes Overview's "everything else" band, which is large because hundreds of tags hold only one or two notes each.

## What is already true in Notion

Nita set this up and checked it on Theology:

- **Tags** has sub-items on: two relations from Tags to itself, **Parent item** and **Sub-item**.
- About 20 themes exist, with well over 100 tags nested. Names are Nita's and still changing, so never hardcode one. "Theology" in this brief is an example; the real theme is currently named "Bible Study & Theology".
- **Notes** has a **Theme** rollup (Tags → Parent item). It is for reading in Notion only. The app does not use it.
- **Tags** also has rollups, including one that counts nested tags and one named **Parent Tag**. The app does not use them.
- **Tags** may have a **Stands alone** checkbox, ticked for tags that have no parent on purpose. This build does not read it.

She is still merging duplicates and nesting other tags, so every slice must work with a half-nested database.

## Rules

1. **Look up, never copy.** The app never writes a parent tag onto a note because its child is there. Moving a tag to another theme must move all its notes with no note edits.
2. **A theme is a top-level tag.** Any tag without a parent is its own theme. Cats and Prayer therefore behave exactly as they do today.
3. **Two levels only.** The app never lets a tag with a parent become a parent, or a tag with children gain a parent. If Notion holds a deeper chain, walk to the top, with a guard against loops.
4. **One note counts once per theme**, even with three tags inside it. A note with tags in two themes counts in both totals. The river still draws it once, in the higher-ranked theme, as now.
5. **A missing parent is no parent.** If the parent was trashed or not returned, treat the tag as top-level.
6. **"Untagged" still means no tags at all.**

The standing rules also apply: resolve properties by type + keyword, whole-array read-modify-write on relations, archive not delete, `capture.html` and its modules stay sealed.

## Traps in the current code

- **`relationPropertyName` returns the first relation that targets a database.** Tags now has two that target Tags, so it could return either one. Add a separate resolver that also matches the keyword `parent`. Do not change the shared function.
- **Match on type `relation` as well as the keyword.** A rollup on Tags is also named with "Parent", so a match on the name alone can pick the wrong property. If more than one relation matches, stop and report it.
- **Never read children from the Sub-item property.** Inline relations stop at 25. Build children by inverting each tag's parent across all Tags pages, which `buildFindIndex` already fetches.
- **`tallyTagPairs` is shared with Home.** Leave it alone. For Overview, pass it notes whose `tagIds` are already mapped to theme ids.
- **Drill-down targets use `tag:<id>`** and filter on `tagIds`. A theme needs its own target, `theme:<id>`, that filters on theme ids. Otherwise tapping Theology shows only notes tagged Theology directly.

## Slices

One PR per slice. Share screenshots, stop, and wait for "merge". Verify each live before starting the next.

### T1: The lookup (nothing visible changes)

- Resolve the parent relation on Tags. If it is missing, resolve to `null` and leave the app as it is today.
- In `buildFindIndex`, add `parentId` to each tag record.
- Add shared helpers: `tagThemeId(id)`, `tagChildren(id)` and `noteThemeIds(note)` (unique theme ids).
- Add a line to the `?overviewDebug=1` dump: tags with a parent, top-level tags with children, and top-level tags without children.

**Accept:** Overview's numbers match the previous build. The debug line's counts match what Nita sees in Notion (she checks this).

### T2: Overview counts by theme

- **Count by theme:** `ovAggregate` gains a `themes` tally, per sub-period and in total. Keep the `tags` tally.
- **Switch to theme ids:** `ovSelectThemes`, `ovYearTop` and the colors that depend on it, `ovPrimarySeries`, `ovSeasons`, `ovChipNotes`, and the `tag:`, `else` and `seg:` drill-downs.
- **Chapter cards:**

| Chapter | Counts by |
| --- | --- |
| Began | Specific tag, so a new interest inside a theme still shows |
| Grew, Stayed, Faded | Theme |
| Connected (pairs, and tags across domains) | Theme. Two tags in one theme are not a pair |

- **Color:** a nested tag named in a card wears its theme's color.
- **Name the detail:** when one nested tag is on at least half of a theme finding's notes, and the finding has at least three notes, add "led by #Apologetics" to the sentence. "Often alongside" must skip every tag inside the finding's own theme.
- **Theme drill-down:** open with **What's inside**, one row per nested tag with a bar and count, largest first. Add a last row, "Theology only", for notes with no nested tag. Tapping a row filters the notes below; tapping again clears it. Caption: "A note can appear under more than one tag."
- **"Everything else" drill-down:** open with the same What's inside block, listing the themes in the band, largest first. Tapping one filters the notes below. The band keeps its name and color, and Overview still shows five themes.

**Accept, on test data:**
- A note tagged Apologetics and Polemics adds 1 to Theology, not 2.
- A note tagged Apologetics and Cats counts in both totals and is drawn once in the river.
- "Everything else" holds only notes with no tag in a shown theme.
- The chip count, the drill-down count and the list length agree.
- Every note in "everything else" can be reached through at least one theme row.
- With no parents set, the screen matches the previous build.

Theme colors may change once, because the year's top five will change. That is expected.

### T3: Tag profile and note pills

- **A theme's profile** (a tag with children): the summary line, tiles and notes list cover the tag and everything inside it. Each note appears once. Add the same **What's inside** block above the list, filtering the list and combining with the Type filter and search.
  - Query Notes with an `or` of `contains` filters, chunked to stay within Notion's filter limit, then remove duplicates by id.
  - Projects, People, Collections and Resources stay direct-only in this build.
- **A nested tag's profile:** `Theology ›` above the title, linking to the theme.
- **Theme property** in the rail of any tag without children: set, change or clear the parent. The picker lists top-level tags only and excludes the tag itself.
- **Note profile:** a nested tag's pill reads `Theology › Apologetics`. The label opens Apologetics; the caret still edits the note's tags. Other screens keep the short name.

**Accept:** the Theology profile's note count equals the number of different notes across Theology and its children. Changing a tag's theme in the app shows in Notion, and Overview follows after a refresh. No note was edited.

### T4: A theme for new tags

- After a tag is created in the Inbox, a profile, Compose or quick-create, offer **Add a theme** on the confirmation toast. It opens the T3 picker. Ignoring it is fine and never blocks the save.
- Creation paths: `applyNoteNewTag`, `applyBulkNewTag`, and `pfeCreateAndLink` when the database is Tags. Use one shared component.
- Keep **Undo** wherever the toast already has it.
- Capture is sealed, so tags created there get no prompt.

**Accept:** each path creates the tag with or without a theme. Undo behaves as before. The new parent is used without a page reload.

## Not in this build

- **"Needs a theme" list.** It would catch skipped tags and those made in Capture. It needs a mock first, and a way to mark tags that stand alone on purpose, such as Cats, so they don't sit in the list forever. The **Stands alone** checkbox can do that.
- **Home's flags, Weekly Review's tag panel and Find's tag insights** keep counting specific tags. Revisit after living with Overview.
- **Bulk nesting in the app.** Nita is doing this in Notion.

## Decisions

| Decision | Status |
| --- | --- |
| Keep specific tags and group them under parent tags | Nita, Dec 22 |
| Enter only the specific tag; the app finds the parent | Nita, Dec 22 |
| The relationship is visible in Notion too | Nita, Dec 22; done |
| Look up the parent rather than write it to notes | Recommended to Nita, Dec 22 |
| "Everything else" opens to a list of its themes | Default; confirm at T2 screenshots |
| Five themes in Overview, not eight | Default; revisit after a few weeks of use |
| Began by specific tag, other chapters by theme | Default; confirm at T2 screenshots |
| "Led by #tag" in card sentences | Default; confirm at T2 screenshots |
| Theme profile's other connections stay direct-only | Default; confirm at T3 screenshots |

## Testing

Build and test against made-up data only. Do not read, log or screenshot Nita's real notes. Live checks are hers.

Minimum test set: one theme with three nested tags; a note with two of them; a note tagged with the theme alone; a note across two themes; a standalone tag; an untagged note; a tag whose parent is missing; two tags that are each other's parent.

## Docs to update when done

- **Conventions:** a new addendum covering the six rules, What's inside, and the `Theme › Tag` pill.
- **Backend Notes:** the Tags self-relation, how it is resolved, and why Sub-item is never read.
- **Roadmap:** move Themes to Done and add the "Needs a theme" list to v2 candidates.
