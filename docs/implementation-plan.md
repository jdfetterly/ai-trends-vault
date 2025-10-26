# Implementation Plan

## Current State
- Workspace bootstrap is complete: `package.json`, `tsconfig.json`, `.gitignore`, node_modules, and the README reflect the DevBootstrap + setup docs.
- Configs/templates are populated under `vault/AI/config`, `vault/AI/templates`, and `vault/AI/dashboards`, plus seeded notes in `AI/Papers` and `AI/News` so dashboards/dataview blocks render.
- Helper scripts (`normalize-topics`, `post-create-hooks`, `fetch-papers`) and shared utilities exist, but they still need automated tests, richer logging, and Cron integration.
- Obsidian-side validation (plugin wiring, Cron jobs, Omnisearch saved searches, Smart Connections checks) has not been run inside the vault yet; those remain open.

## Next Steps
1. **Vault-side validation:** walk through Simple RSS/RSS Copyist + Daily News Briefing configs inside Obsidian, confirm notes land in the right folders, and capture screenshots/logs for the runbook.
2. **Script hardening:** add automated tests (or fixture-driven dry-runs) for `normalize-topics`, `post-create-hooks`, and `fetch-papers`; document expected exit codes and failure modes.
3. **Cron + saved-search automation:** configure Cron plugin jobs plus Omnisearch saved searches/hotkeys, and record troubleshooting guidance in `docs/VaultSetup.md` or a new ops doc.
4. **Operational backstops:** expand `vault/AI/config/readme.md` + README runbook entries with failure-handling steps (error note naming, raw-feed capture paths, Smart Connections recovery).

## Phase 1 — Workspace Bootstrap
- [x] Add the canonical `package.json` (name, version, `type: module`) plus scripts `build`, `normalize`, and `postcreate` exactly as described in `docs/DevBootstrap.md`.
- [x] Add `tsx` and `typescript` devDependencies, run `npm install`, and confirm lockfile generation is reflected in repo instructions (no coding yet).
- [x] Create `tsconfig.json` with the strict compiler options (`ES2022` target/module, bundler resolution, `resolveJsonModule`, `outDir: dist`) to support scripts.
- [x] Flesh out `README.md` with setup steps: npm install, pointing Obsidian at `/vault`, required plugins list, and how helper scripts will be invoked (reference `docs/ObsidianSetup.md` + `docs/VaultSetup.md`).
- [x] Update `.gitignore` to include standard Node artifacts plus `vault/.obsidian/` per the Obsidian setup guidance.
- [x] Verify `npm run build` (TypeScript compile) and both helper script commands exit cleanly (even as stubs) before moving to Phase 2.

## Phase 2 — Ingestion Configs & Templates
- [x] Populate `vault/AI/config/feeds_papers.json` with the four arXiv feeds listed in the PRD.
- [x] Write `vault/AI/config/vocab.md` with canonical topics and synonym mappings so scripts/plugins share the same taxonomy.
- [x] Author `vault/AI/config/rss_template_papers.mustache` with the frontmatter + body structure from PRD §7.1, ensuring compatibility with Simple RSS / RSS Copyist.
- [x] Create `vault/AI/templates/article.md` (shared note template) so manual notes stay in sync with automated ones.
- [x] Draft `vault/AI/dashboards/Trends Dashboard.md` containing the Dataview blocks and Database Folder instructions from PRD §9.
- [x] Document, in `vault/AI/config/readme.md`, how each config file is used (feeds, template path, vocab maintenance) for future maintainers.

## Phase 3 — Helper Scripts & Sample Data
- [x] Stand up shared utilities under `scripts/lib/` for file IO, vocab parsing, slug helpers, and ISO date/cluster formatting.
- [x] Implement `scripts/normalize-topics.ts` (glob + dry-run support, synonym mapping, unknown-topic reporting, verbose flag) per PRD §11.2.
- [x] Implement `scripts/post-create-hooks.ts` (file selection via `--files`, `--git`, or `--all`, automatic cluster IDs, default scoring, warnings for missing metadata).
- [x] Add `scripts/fetch-papers.ts` + `npm run fetch:papers` to simulate RSS ingestion and seed test data without Obsidian.
- [x] Seed representative notes into `vault/AI/papers` and `vault/AI/news` so dashboards/dataview blocks render before live feeds run.
- [ ] Add regression tests or fixture folders that exercise the three scripts (success path, dry-run, invalid vocab) before wiring them into Cron.
- [ ] Evaluate log verbosity/JSON output so Cron/Templater jobs can detect failures programmatically (exit codes, warning counts).


## Phase 4 — Automation & Scheduling
- [x] Document Cron job setup: commands, time windows (07:05 RSS, 07:15 news, 07:20 Smart Connections rebuild) and how to configure them inside Obsidian’s Cron plugin.
- [x] Provide guidance for integrating Daily News Briefing vs. pure RSS for news, including required template tweaks and where outputs should land.
- [x] Capture failure-handling procedures (error note locations, raw feed capture paths) per PRD §14 so operational issues are diagnosable.
- [x] Outline verification steps after each daily run (check dashboard, Omnisearch, Smart Connections reindex) aligned with PRD §16.
- [x] Define optional future enhancements (entity normalization, scoring scripts) as backlog items to keep scope visible after initial automation lands.

## Phase 5 — Obsidian Runtime & Daily Search Enablement
1. **Vault linkage + folder sanity**
   - [x] Confirm the active Obsidian vault root points to `ai-trends-vault/vault` (or an equivalent symlink) and that the sidebar exposes `AI/Papers`, `AI/News`, `AI/Dashboards`, `AI/Templates`, and `AI/Config`.
   - [x] Add/verify `.gitignore` includes `vault/.obsidian/` so local plugin metadata stays untracked while still living inside the repo.
2. **Plugin baseline**
   - [x] Install and enable: Dataview, Database Folder (via BRAT: “DB Folder”), Omnisearch, Smart Connections, Cron, Simple RSS, RSS Copyist, and Daily News Briefing (if using the LLM-powered news path).
   - [x] In Omnisearch settings, limit the search scope to `AI/` and enable indexing of frontmatter so metadata edits are queryable.
3. **Ingestion plugin configuration**
   - [x] Simple RSS / RSS Copyist: add the four arXiv feeds, set output folder `AI/Papers/`, attach `AI/Config/rss_template_papers.mustache`, and run a manual “Fetch all” smoke test.
   - [x] Daily News Briefing (or alternate news RSS): configure the topic list, API key (if needed), output folder `AI/News/`, add the recency-focused custom prompt, and run a manual generation to confirm files land with the article template schema.
   - [ ] **Follow-up:** Verify RSS Copyist ingestion after weekday arXiv updates (weekend feeds may be empty); confirm it captures the latest 24h batch once new entries exist.
4. **Dashboard + Database Folder views**
   - [x] Create/verify `AI/Dashboards/AI Papers.md` and `AI/Dashboards/AI News.md` render without YAML errors, include the five columns (`date`, `title`, `topics`, `entities`, `signal_score`, plus the `__file__` metadata column), and limit their Dataview query to the last 30 days.
   - [x] Ensure `Trends Dashboard.md` embeds both views and that Dataview blocks render once at least one paper/news note exists.
5. **Cron-driven daily cadence**
   - [ ] Cron job #1 (07:05): run “Simple RSS: Fetch all”.
   - [ ] Cron job #2 (07:15): run “Daily News Briefing: Generate briefing” (or the alternate news fetch command).
   - [ ] Cron job #3 (07:20): run “Smart Connections: Rebuild index” so embeddings power Related Items.
   - [ ] Optional Cron job #4 (07:25): trigger a shell/Templater command to run `npm run normalize && npm run postcreate` against the repo.
6. **Daily search workflow (Omnisearch)**
   - [ ] Enable Omnisearch’s “Saved search” feature (Settings → Omnisearch → Saved searches) and create a query such as `path:AI/ (bucket:Papers OR bucket:News)` sorted by “Last modified”.
   - [ ] Add a filter chip (within Omnisearch) for “Updated within: 1 day” to mimic a “daily search” that highlights the latest ingest.
   - [ ] Assign the saved search to a dedicated hotkey or command palette favorite so it can be run immediately after the Cron jobs finish.
   - [ ] Document in the runbook that the operator should run this saved search daily, spot-check top hits for accuracy, and log anomalies in `/AI/Papers/_errors/` or `/AI/News/_errors/`.
7. **Smart Connections + related tooling**
   - [ ] Verify Smart Connections embeddings update after the Cron job by checking for suggestions adjacent to `Trends Dashboard.md`.
   - [ ] Note the manual recovery step: run the Smart Connections “Rebuild index” command if embeddings fall behind or after large vault edits.
