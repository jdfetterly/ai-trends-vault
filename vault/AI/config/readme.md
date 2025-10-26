# AI Config Folder Guide

Everything in `vault/AI/config/` feeds either an Obsidian plugin (Simple RSS, RSS Copyist, Daily News Briefing) or the helper scripts (`normalize-topics`, `post-create-hooks`, `fetch-papers`). Treat these files as source-of-truth; any time you change them, re-run the tool(s) listed in **Who uses it** so new values propagate.

---

## `feeds_papers.json`
- **What it is:** List of RSS endpoints (currently the four arXiv subjects from the PRD).
- **Who uses it:** `scripts/fetch-papers.ts`, Simple RSS / RSS Copyist (when you import via the plugin’s “Load feeds from file” option), and any external automation pointing at this repo.
- **How to edit:** Keep the JSON array of URLs. Add/remove feeds one per line. After saving:
  1. Run `npm run fetch:papers -- --limit 1` to confirm the JSON parses.
  2. In Obsidian, refresh the Simple RSS / Copyist feed list so the plugin pulls the new endpoints.
- **Common tweaks:** Swap in additional arXiv categories, vendor blogs, or custom RSS endpoints as your tracking scope grows.

---

## `vocab.md`
- **What it is:** Canonical topic vocabulary plus synonym mappings (`alias -> canonical`).
- **Who uses it:** `npm run normalize`, `npm run postcreate`, and any Dataview queries relying on consistent `topics` frontmatter.
- **How to edit:**
  1. Add new canonical slugs to the “Canonical Topics” line (lowercase, kebab-case).
  2. Append synonyms under “Synonyms → Canonical”. Keep one mapping per line, `alt -> canonical`.
  3. Save and run `npm run normalize -- --dry-run` to preview changes; if clean, rerun without `--dry-run` to write updates.
- **Tips:** When a helper script warns about an unknown topic, add it here, rerun `normalize`, and commit both the vocab change and any note updates.

---

## `rss_template_papers.mustache`
- **What it is:** Mustache template consumed by Simple RSS / RSS Copyist when building paper notes inside `AI/Papers`.
- **Who uses it:** Both RSS plugins, `scripts/fetch-papers.ts`, and any process that references this template path.
- **How to edit:**
  1. Keep every frontmatter key (`type`, `bucket`, `date`, `title`, `source`, `url`, `authors`, `topics`, `entities`, `signal_score`, `cluster_id`, `summary`) so helper scripts don’t fail.
  2. Update the body copy (bullet list, headings) as needed, but preserve Mustache variables (`{{title}}`, `{{link}}`, `{{description}}`, etc.).
  3. Test by running `npm run fetch:papers -- --limit 1` and checking the newly generated file, or trigger “Simple RSS: Fetch all” in Obsidian.
- **Rollback plan:** If you break the template, revert from git or copy the previous version from history; then rerun the plugin to regenerate affected notes.

---

## `rss-copyist/*.md`
- **What it is:** Individual feed configs for RSS Copyist (each file stores feed name, URL, output folder, template path, filename pattern).
- **Who uses it:** RSS Copyist exclusively.
- **How to edit:** The frontmatter fields mirror the plugin UI. Update the `url`, `path`, or `template` keys here if you prefer editing in a text editor; then reload Copyist to pick up the changes.

---

## Future additions
- Place news-specific templates (e.g., `rss_template_news.mustache`) or Daily News Briefing prompts alongside the existing files.
- Document new assets in this README so operators know which plugin or script depends on them and what tests to run after edits.

---

### Quick reference
| File | Primary consumer | After editing, run… |
| --- | --- | --- |
| `feeds_papers.json` | Fetch script, RSS plugins | `npm run fetch:papers`, refresh feeds |
| `vocab.md` | normalize/postcreate scripts | `npm run normalize -- --dry-run` |
| `rss_template_papers.mustache` | RSS plugins, fetch script | `npm run fetch:papers` or Simple RSS fetch |
| `rss-copyist/*.md` | RSS Copyist | Reload Copyist / run “Fetch all” |

Keep this folder version-controlled; never rename files referenced by plugin settings unless you plan to update the plugin paths at the same time.***
