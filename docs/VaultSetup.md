# Vault Setup — Use `repo/vault` as your Obsidian vault

Goal: point Obsidian directly at your **repo’s `vault/` folder** so anything your scripts/plugins write appears instantly in Obsidian.

---

## Prerequisites
You have this structure in your repo:
```
ai-trends-vault/
  ...
  vault/
    AI/
      Papers/
      News/
      Dashboards/
      Templates/
      Config/
```

---

## A. Point Obsidian to the `vault/` folder
1. Open **Obsidian** → **Open folder as vault**.
2. Select `.../ai-trends-vault/vault` (the `vault/` subfolder, not the repo root).
3. Obsidian will create `vault/.obsidian/` — expected.
4. (Optional) In your repo, add to `.gitignore`:
   ```
   vault/.obsidian/
   ```

**Result:** Obsidian’s vault root = `vault/`. The `AI/` subtree is visible in the sidebar.

---

## B. Verify repo ↔ vault linkage
- In Obsidian, create `AI/Papers/test.md`.
- In your editor (Cursor), open `vault/AI/Papers/test.md`.
- If both show the same file, you’re linked correctly.

---

## C. Drop in templates and config
Ensure these files exist (from your project docs):
- `AI/Dashboards/Trends Dashboard.md`
- `AI/Templates/article.md`
- `AI/Config/feeds_papers.json`
- `AI/Config/rss_template_papers.mustache`
- `AI/Config/vocab.md`

Create any missing files now.

---

## D. Install required plugins (in this vault)
**Settings → Community plugins → Browse/Install → Enable**
- Dataview
- Database Folder
- Omnisearch
- Smart Connections (embeddings)
- Cron
- Simple RSS *or* RSS Copyist
- *(Optional)* Daily News Briefing

---

## E. Configure the Papers pipeline (arXiv via RSS)
Using **Simple RSS** (similar for RSS Copyist):
1. Add feeds:
   - `https://export.arxiv.org/rss/cs.AI`
   - `https://export.arxiv.org/rss/cs.CL`
   - `https://export.arxiv.org/rss/cs.LG`
   - `https://export.arxiv.org/rss/stat.ML`
2. **Output folder:** `AI/Papers/`
3. **Template file:** `AI/Config/rss_template_papers.mustache`
4. **Test:** Command Palette → *Simple RSS: Fetch all*.  
   You should see new files in `AI/Papers/`.

---

## F. Configure the News pipeline (choose one)
**Option A — Daily News Briefing**  
- Topics: `AI, artificial intelligence, LLM, generative AI, agents, RAG, multimodal, AI safety, compute, knowledge graph`  
- Output: `AI/News/`  
- Filename: `{{date:YYYY-MM-DD}} – AI Trends.md`

**Option B — Pure RSS**  
- Add vendor/news feeds to the RSS plugin  
- Output: `AI/News/`  
- Use a Mustache template aligned with `article.md` frontmatter

**Test:** Run “Generate”/“Fetch” once and confirm a note appears in `AI/News/`.

---

## G. Create the Database Folder views
The Trends Dashboard embeds two Database Folder notes named **AI Papers** and **AI News**. If those notes do not exist, clicking the placeholders simply opens a blank page. Create both notes once and commit them so every teammate inherits the same tables.

1. **AI Papers (30d)**
   1. Create `AI/Dashboards/AI Papers.md` with this starter content:
      ````md
      ---
      database-plugin: basic
      ---

      ```yaml:dbfolder
      name: AI Papers (30d)
      description: Latest arXiv/RSS entries
      columns: []
      filters:
        enabled: false
        conditions:
      config:
        remove_field_when_delete_column: false
        cell_size: normal
        sticky_first_column: false
        group_folder_column:
        remove_empty_folders: false
        automatically_group_files: false
        hoist_files_with_empty_attributes: true
        show_metadata_created: false
        show_metadata_modified: false
        show_metadata_tasks: false
        show_metadata_inlinks: false
        show_metadata_outlinks: false
        show_metadata_tags: false
        source_data: query
        source_form_result: |
          FROM "AI/Papers"
          WHERE date >= date(today) - dur(30 days)
        source_destination_path:
        row_templates_folder: /
        current_row_template:
        pagination_size: 10
        font_size: 16
        enable_js_formulas: false
        formula_folder_path: /
        inline_default: false
        inline_new_position: last_field
        date_format: yyyy-MM-dd
        datetime_format: yyyy-MM-dd HH:mm:ss
        metadata_date_format: yyyy-MM-dd HH:mm:ss
        enable_footer: false
        implementation: default
      ```
      ````
   2. Inside Obsidian, open the Database Folder UI (command palette → *Database Folder: Open database*). Add these columns so edits stay in sync with frontmatter:
      - `date` — **Date** column type (`Frontmatter field: date`).
      - `title` — **Text** column pointing at the note title/frontmatter `title`.
      - `topics` — **Tags/Array** column bound to `topics`.
      - `entities` — **Text/Tags** column bound to `entities`.
      - `signal_score` — **Number** column bound to `signal_score`.
      - (Optional) Use the **Filters** tab to add `date is on or after (today - 30 days)` once the UI loads; this keeps YAML simple while giving you the rolling window you want.
   3. In the **Source** tab keep `FROM "AI/Papers"` and optionally append `WHERE date >= date(today) - dur(30 days)` if you prefer the filter in the query instead of the UI filter.

   2. **AI News (30d)**
   - Duplicate the same structure into `AI/Dashboards/AI News.md`, but set `name: AI News (30d)` and change the source/query to:
     ```text
     FROM "AI/News"
     WHERE date >= date(today) - dur(30 days)
     ```
   - Re-use the exact same five columns and 30‑day filter.

Once both notes exist, the embeds `![[AI Papers]]` and `![[AI News]]` inside `Trends Dashboard.md` resolve to the live tables instead of opening an empty note.

---

## H. Load the dashboard
Open `AI/Dashboards/Trends Dashboard.md`.  
If Dataview is enabled and you’ve created at least one item, the tables should render.

---

## I. Schedule daily runs (Cron)
Add three jobs:
- **07:05** → RSS plugin “Fetch/Sync all” (Papers)
- **07:15** → Daily News Briefing “Generate briefing” *or* RSS fetch (News)
- **07:20** → Smart Connections “Rebuild index”

(Use Cron’s command picker to select the exact plugin commands.)

---

## Sanity checklist
- Obsidian vault root is `ai-trends-vault/vault`.
- You can see: `AI/Papers`, `AI/News`, `AI/Dashboards`, `AI/Templates`, `AI/Config`.
- Test notes appear in both Obsidian and your repo under `vault/AI/...`.
- After a manual fetch, new items appear and the dashboard lists them.
- Smart Connections shows suggestions after **Reindex**.

---

## J. Common gotchas
- **Opened repo root as vault:** Re-open using the **`vault/`** subfolder specifically.
- **Template not applied:** Check the exact path to `AI/Config/rss_template_papers.mustache`.
- **Dataview errors:** Ensure the plugin is installed and enabled; save the note.
- **No embeddings suggestions:** Run Smart Connections **Reindex** after first ingestion.

---

## What this gives you
- Single source of truth (repo `vault/` = Obsidian vault).
- Immediate feedback while developing automation.
- Easy portability: open `vault/` on any machine to resume.
