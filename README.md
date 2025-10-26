# AI Trends Vault

Workspace for ingesting AI research (arXiv papers + curated news) into an Obsidian vault. The repo ships helper scripts, config/templates, and docs so automation can run locally or via Obsidian plugins.

## Repo Tour
- `vault/AI/papers`, `vault/AI/news` — destination folders for plugin output plus seeded sample notes used by the dashboards.
- `vault/AI/dashboards` — Dataview + Database Folder definitions (Trends Dashboard embeds the Papers & News tables).
- `vault/AI/templates/article.md` — canonical template used by RSS, Daily News Briefing, and manual notes.
- `vault/AI/config` — feed definitions, Mustache templates, and the shared topic vocabulary (`vocab.md`).
- `scripts/` — TypeScript helpers for topic normalization, post-create metadata fixes, sample RSS pulls, and shared utilities inside `scripts/lib`.
- `docs/` — PRD, setup instructions, and the phased implementation plan.

## Getting Started
**Prereqs**
- Node.js 18+
- npm 9+
- Obsidian desktop with community plugins enabled

**Install helper tooling**
```bash
npm install
npm run build            # compiles TypeScript in scripts/
```

**Seed sample data (optional)**
```bash
npm run fetch:papers -- --limit 2   # drops notes into vault/AI/papers
npm run postcreate -- --all         # fills cluster_id + default metadata
```

## Helper Scripts
| Command | Purpose | Common flags |
| --- | --- | --- |
| `npm run build` | Compile the TypeScript helpers via `tsc -p .`. | — |
| `npm run normalize [-- …]` | Normalize `topics` using `vault/AI/config/vocab.md`, dedupe, and warn on unknown terms. | `--dry-run`, `--pattern <glob>`, `--verbose` |
| `npm run postcreate [-- …]` | Ensure notes contain mandatory frontmatter (`type`, `bucket`, `date`, `cluster_id`, `signal_score`, etc.) and seed defaults. | `--files <paths…>`, `--git [ref]`, `--all`, `--dry-run`, `--verbose` |
| `npm run fetch:papers [-- …]` | Pull recent entries from `feeds_papers.json` and create notes using the shared template. | `--limit <n>` |

**Examples**
```bash
npm run normalize -- --dry-run -v
npm run postcreate -- --git main..HEAD
npm run fetch:papers -- --limit 1
```

Scripts rely on `scripts/lib` (frontmatter parsing, slug helpers, vocab loading). Passing an unsupported flag prints the built-in usage summary.

## Obsidian Vault Setup
1. Open Obsidian → `Open folder as vault` → select `ai-trends-vault/vault`.
2. Keep `.obsidian/` untracked (already listed in `.gitignore`).
3. Enable: Dataview (toggle “Allow JavaScript queries”), Database Folder (BRAT "DB Folder"), Omnisearch, Smart Connections, Cron, Simple RSS or RSS Copyist, Daily News Briefing (if you want LLM-generated news).
4. Check that `AI/Papers`, `AI/News`, `AI/Dashboards`, `AI/Templates`, `AI/Config` appear in the file explorer.
5. Open `AI/dashboards/Trends Dashboard.md` to confirm the Dataview + Database Folder widgets render using the seeded notes.

Detailed screenshots/live setup steps live in `docs/ObsidianSetup.md` and `docs/VaultSetup.md`.

## Ingestion Workflow
1. **Simple RSS / RSS Copyist**
   - Import the four feeds from `vault/AI/config/feeds_papers.json`.
   - Output folder: `AI/Papers/`.
   - Template: `AI/Config/rss_template_papers.mustache`.
   - Filename: `{{date:YYYY-MM-DD}}-{{slug}}`.
2. **Daily News Briefing (or alternate RSS)**
   - Topics: `AI, artificial intelligence, LLM, generative AI, agents, RAG, multimodal, AI safety, compute, knowledge graph`.
   - Output folder: `AI/News/`.
   - Template: align with `AI/Templates/article.md` so helper scripts can parse the frontmatter.
3. **Manual notes**
   - Use `AI/Templates/article.md` via Templater/native templates to keep schema parity.
4. **Post-ingest cleanup**
   - Run `npm run normalize` then `npm run postcreate` (manually or via Cron) after each ingest window.

## Automation & Scheduling
Suggested Cron plugin schedule (adjust to taste):

| Time  | Command | Purpose |
| --- | --- | --- |
| 07:05 | `Simple RSS: Fetch all` | Fetch latest arXiv entries into `AI/Papers`. |
| 07:15 | `Daily News Briefing: Generate briefing` *or* alternate news RSS fetch | Capture curated news into `AI/News`. |
| 07:20 | `Smart Connections: Rebuild index` | Refresh embeddings for related-item suggestions. |
| 07:25 | Shell/Templater job → `npm run normalize && npm run postcreate` | Normalize metadata immediately after ingest. |

Tips:
- Cron → Advanced → “Run shell command” lets you execute the helper scripts (remember to `cd <repo>` first).
- Keep a short log or screenshot per job; the runbook will reference these when we formalize it.

## Verification & Troubleshooting
- **Dashboard check:** open `AI/dashboards/Trends Dashboard.md`. Topic Momentum (Dataview) and Weekly Trendline (DataviewJS) should populate, and the Database Folder embeds should list the last 30 days for papers/news.
- **Saved searches:** configure Omnisearch to scope queries to `AI/` and store a “Updated within 1 day” filter for the daily review.
- **Helper script warnings:** update `vault/AI/config/vocab.md` when `normalize-topics` reports unknown terms, then rerun the script.
- **Feed/template failures:** log incidents under `AI/Papers/_errors/` or `AI/News/_errors/`, stash raw payloads in `AI/Config/_raw/`, fix the template, and rerun the fetch command.
- **Smart Connections:** after the 07:20 job, confirm suggestions appear next to the dashboard; rerun “Rebuild index” manually if they lag.

## Daily Checklist
1. Review Cron (or manual) logs for RSS, news, Smart Connections, and helper-script runs.
2. Open the Trends Dashboard; confirm Dataview + Database Folder sections render without errors.
3. Spot-check one new paper and one news note for `topics`, `entities`, `signal_score`, and `cluster_id`.
4. Run `npm run normalize -- --dry-run` to confirm no outstanding warnings.
5. Capture anomalies in `_errors` folders and note them for the runbook/backlog.

## Reference Docs & Backlog
- `docs/PRD.md` — end-to-end requirements, plugin expectations, Cron timing.
- `docs/implementation-plan.md` — phased milestones + remaining backlog.
- `docs/ObsidianSetup.md`, `docs/VaultSetup.md` — detailed vault linkage walkthroughs.
- `vault/AI/config/readme.md` — notes on feeds, templates, and vocab maintenance.

Future enhancements (entity normalization, smarter scoring, automation hooks) stay tracked in the PRD and implementation plan. Contributions that keep the helper scripts testable and the vault self-documenting are encouraged.
