# PRD — AI Trends Vault (Obsidian)

## 1) Summary
Create an Obsidian-based system that ingests AI research papers and AI news daily, normalizes them into a common metadata schema, and surfaces time-series “trend” insights in a dashboard. The solution is Obsidian-native (no external graph DB). Optional embeddings suggest related notes.

**Primary outcomes**
- Two daily runs:
  1. **Papers** (arXiv subjects: cs.AI, cs.CL, cs.LG, stat.ML)
  2. **News** (AI trends and vendor updates)
- Notes written with consistent **frontmatter**.
- **Dashboard** providing topic momentum, weekly trendlines, “fresh today,” and quick filtering.
- **Related articles** suggested via embeddings.

## 2) Goals / Non-Goals
**Goals**
- Zero-maintenance daily collection to `/AI/Papers` and `/AI/News`.
- Queryable “database” of articles using Dataview & Database Folder.
- Trend views over weeks/months.
- Semantic “related notes” via embeddings.

**Non-Goals (initial release)**
- No external graph database.
- No heavy ML scoring; start with simple `signal_score` heuristics.
- No editorial curation UI beyond editing notes.

## 3) Users & Context
- **JD (owner):** runs daily pipelines, reviews dashboard, opens source docs to prep content and strategy.
- **Future collaborators:** read-only; rely on dashboard tables and search.

## 4) Dependencies (plugins/tools)
- Dataview — query vault as DB.
- Database Folder — editable table views over notes.
- Omnisearch — relevance-ranked search across vault.
- Smart Connections — embeddings-based related notes.
- Cron — schedule daily commands.
- Simple RSS *or* RSS Copyist — pull RSS to markdown with templates.
- Daily News Briefing — AI-powered daily news summaries (optional alternative to RSS for news).
- (Optional) Obsidian Git — daily commit/sync.

## 5) Vault Structure
```
/AI/
  /Papers/
  /News/
  /Dashboards/
  /Templates/
  /Config/
```

## 6) Data Model (Frontmatter Schema)
Single schema for both papers and news.

```yaml
---
type: article              # constant for query simplicity
bucket: papers | news
date: 2025-10-19           # ISO date
title: "..."
source: "arXiv" | "The Verge" | "OpenAI Blog" | ...
url: "https://..."
authors: ["Last, First"]   # empty for most news
topics: [agents, multimodal, RAG, compute, safety, regulation, tooling, knowledge-graph, inference]
entities: [OpenAI, Anthropic, Google, Meta, NVIDIA]
signal_score: 0.0..1.0     # rough importance
cluster_id: 2025w42-agents # week-topic label (for quick grouping)
summary: >-
  One-paragraph concise summary.
---
```

**Controlled vocabulary** lives at `/AI/Config/vocab.md` (canonical `topics`, synonyms).

## 7) Ingestion Pipelines
### 7.1 Papers (arXiv via RSS)
**Sources (RSS):**
- https://export.arxiv.org/rss/cs.AI
- https://export.arxiv.org/rss/cs.CL
- https://export.arxiv.org/rss/cs.LG
- https://export.arxiv.org/rss/stat.ML

**Mechanics**
- Use **Simple RSS** (or **RSS Copyist**) with a Mustache template that emits the schema above and saves to `/AI/Papers`.

**Template (Simple RSS — Mustache)**
```mustache
---
type: article
bucket: papers
date: {{pubDate}}
title: "{{title}}"
source: "arXiv"
url: "{{link}}"
authors: []
topics: []
entities: []
signal_score: 0.5
cluster_id: {{date:YYYY-[w]ww}}-papers
summary: >-
  {{description}}
---
# {{title}}
- **arXiv:** {{link}}
- **Published:** {{pubDate}}

## Abstract
{{{content}}}
```

### 7.2 News (AI trends)
**Option A — Daily News Briefing plugin (preferred, minimal glue)**
- Configure topics: `AI, artificial intelligence, LLM, generative AI, agents, RAG, multimodal, AI safety, compute, knowledge graph`.
- Set output folder `/AI/News/` and filename `{{date:YYYY-MM-DD}} – AI Trends.md`.
- Adapt its note formatter to the schema (title/url/summary sections).

**Option B — Pure RSS (no LLM)**
- Use **Simple RSS**/**RSS Copyist** to pull vendor blogs & outlets (OpenAI, Anthropic, Google Research, Meta AI, etc.).

## 8) Scheduling (inside Obsidian)
Use **Cron** to schedule daily commands.
- **07:05 — Papers:** trigger RSS plugin “Fetch/Sync all”.
- **07:15 — News:** trigger Daily News Briefing “Generate briefing” (or RSS fetch).
- **07:20 — Rebuild embeddings:** trigger Smart Connections reindex so related notes reflect new items.

## 9) Dashboard Spec (Dataview + Database Folder)
Create `/AI/Dashboards/Trends Dashboard.md` with these blocks.

**A) Topic momentum (last 8 weeks)**
```dataview
TABLE round(avg(signal_score),2) AS avg_signal, length(rows) AS items
FROM "AI"
WHERE type = "article" AND date >= date(today) - dur(56 days)
FLATTEN topics AS t
GROUP BY t
SORT avg_signal DESC, items DESC
```

**B) Weekly trendline (topic × week)**
```dataview
TABLE dateformat(date, "gggg-[w]ww") AS week, round(avg(signal_score),2) AS avg_signal, length(rows) AS items
FROM "AI"
WHERE type="article"
FLATTEN topics AS t
GROUP BY t, week
SORT week DESC, avg_signal DESC
```

**C) Fresh today**
```dataview
LIST FROM "AI" WHERE date = date(today) SORT bucket ASC, file.name
```

**D) Database Folder views**
- **Papers (30d):** source folder `/AI/Papers`, columns `date,title,topics,entities,signal_score`.
- **News (30d):** source folder `/AI/News`, same columns.

**E) Related items**
Use **Smart Connections** panel for embeddings-based suggestions adjacent to the dashboard note.

## 10) “Signal” Heuristics (initial)
Keep it simple; editable in-note:
- Papers: +0.1 if benchmark result; +0.1 if multi-lab; +0.1 if high-impact keyword.
- News: +0.1 if Tier-1 source; +0.1 if ≥2 outlets covered; +0.1 if GA/launch. Cap 1.0.

Later you can script this, or compute weekly z-scores per topic.

## 11) Configuration Files
**/AI/Config/feeds_papers.json**
```json
{
  "feeds": [
    "https://export.arxiv.org/rss/cs.AI",
    "https://export.arxiv.org/rss/cs.CL",
    "https://export.arxiv.org/rss/cs.LG",
    "https://export.arxiv.org/rss/stat.ML"
  ]
}
```

**/AI/Config/vocab.md**
```md
# Canonical Topics
agents, RAG, multimodal, compute, safety, regulation, tooling, knowledge-graph, inference, datasets, evaluation

## Synonyms
agentic -> agents
retrieval-augmented -> RAG
world-models -> multimodal
rlhf -> evaluation
sft -> evaluation
```

**Cron jobs (concept)**
```
07:05  Simple RSS: Fetch All
07:15  Daily News Briefing: Generate Briefing
07:20  Smart Connections: Rebuild Index
```

## 12) Functional Requirements
- **FR-1** Daily intake creates one markdown file per new paper/news item using the schema.  
- **FR-2** Files saved in the correct folder (`/AI/Papers` or `/AI/News`).  
- **FR-3** Dashboard renders without errors with Dataview queries and Database Folder tables.  
- **FR-4** Omnisearch returns relevant results for any query string across the corpus.  
- **FR-5** Smart Connections suggests related notes after embeddings are built.  
- **FR-6** User can edit `topics`, `entities`, `signal_score` directly in frontmatter; tables reflect updates live.  
- **FR-7** Option to disable one pipeline (papers or news) via plugin settings only.

## 13) Non-Functional Requirements
- **Local-first:** all content stored as markdown in vault.  
- **Performance:** Dashboard loads within ~2 seconds on 5k notes; search remains responsive.  
- **Traceability:** Each note includes `url` and `source`; weekly grouping via `cluster_id`.  
- **Resilience:** On fetch failures, log error note in `/AI/News/_errors` or `/AI/Papers/_errors`.

## 14) Error Handling
- If an RSS fetch fails: write a timestamped error file with feed URL, response code, and retry suggestion.  
- If Daily News Briefing API fails: write an error note with the request topic string and status.  
- If template parsing fails: save raw JSON/XML to `/AI/Config/_raw/` for inspection.

## 15) Security & Privacy
- No secrets in the repo; if using Daily News Briefing with an API key, store it in plugin settings (not frontmatter).  
- Optional: use **Obsidian Git** to back up the vault daily, avoiding any credentials in git history.

## 16) Test Plan (acceptance)
**Unit-ish**
- Validate frontmatter fields present for a sample of N=10 notes from each pipeline.
- Confirm Dataview queries return non-empty tables and correct grouping.

**Integration**
- After a run day, verify:
  - New notes appear in both folders.
  - Dashboard “Fresh today” list matches created files.
  - Omnisearch can find a term present only in body text.
  - Smart Connections suggests related items for a new paper/news file.

**Failure**
- Simulate network failure; check error note is created with diagnostics.

## 17) Risks & Mitigations
- **RSS variability / malformed feeds** → Keep templates lenient; fall back to minimal fields; track known-bad feeds.  
- **LLM summarization drift** (if using Daily News Briefing) → Keep summaries short; rely on original `url` for verification.  
- **Tag sprawl** → Maintain `/AI/Config/vocab.md`; periodically merge via search & replace or Tag Wrangler.

## 18) Open Questions
- Prefer Daily News Briefing (LLM curation) or pure RSS for news?
- Any private/internal sources to add later?
- Should we auto-normalize entities with a small script?

## 19) Build Notes for Cursor
- Treat each plugin integration as a “module” with its own config file under `/AI/Config/` to keep diffs clean.
- Add a small TypeScript script (optional) that:
  - Computes `cluster_id` after file creation (week-topic).
  - Applies a first-pass topic map from synonyms → canonical (`vocab.md`).
- Keep `docs/` with this PRD and setup notes so Codex can use them as context while coding.
