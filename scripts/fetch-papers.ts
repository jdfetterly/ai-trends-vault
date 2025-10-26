import RSSParser from "rss-parser";
import { promises as fs } from "node:fs";
import path from "node:path";
import { formatClusterId } from "./lib/dates";
import { toSlug } from "./lib/strings";

interface FeedConfig {
  feeds: string[];
}

interface Args {
  limit: number;
}

const OUTPUT_DIR = path.resolve("vault/AI/papers");
const CONFIG_PATH = path.resolve("vault/AI/config/feeds_papers.json");

function parseArgs(argv: string[]): Args {
  const tokens = argv.slice(2);
  let limit = 3;
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token === "--limit" || token === "-l") {
      const value = Number(tokens[i + 1]);
      if (!Number.isNaN(value) && value > 0) {
        limit = value;
      }
      i += 1;
    } else if (token.startsWith("--limit=")) {
      const value = Number(token.split("=")[1]);
      if (!Number.isNaN(value) && value > 0) {
        limit = value;
      }
    }
  }
  return { limit };
}

async function loadFeedList(): Promise<string[]> {
  const raw = await fs.readFile(CONFIG_PATH, "utf8");
  const parsed = JSON.parse(raw) as FeedConfig;
  if (!Array.isArray(parsed.feeds) || !parsed.feeds.length) {
    throw new Error(`No feeds defined in ${CONFIG_PATH}`);
  }
  return parsed.feeds;
}

function sanitizeSummary(value?: string | null): string {
  if (!value) return "No summary provided.";
  return value.replace(/\s+/g, " ").trim();
}

function buildNoteContent(options: {
  title: string;
  dateISO: string;
  link: string;
  summary: string;
  abstract: string;
}): string {
  const { title, dateISO, link, summary, abstract } = options;
  return `---
type: article
bucket: papers
date: ${dateISO}
title: "${title.replace(/"/g, '\\"')}"
source: "arXiv"
url: "${link}"
authors: []
topics: []
entities: []
signal_score: 0.5
cluster_id: pending
summary: >-
  ${summary}
---
# ${title}

- **arXiv:** ${link}
- **Published:** ${dateISO}

## Abstract
${abstract}
`.trimStart();
}

async function writePaperNote(filePath: string, content: string) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, content.endsWith("\n") ? content : `${content}\n`, "utf8");
}

function deriveCategory(feedUrl: string): string | null {
  const match = /rss\/([^/?]+)/i.exec(feedUrl);
  return match ? match[1] : null;
}

async function fetchItems(
  feedUrl: string,
  limit: number,
  parser: RSSParser,
): Promise<RSSParser.Item[]> {
  const response = await parser.parseURL(feedUrl);
  if (Array.isArray(response.items) && response.items.length) {
    return response.items.slice(0, limit);
  }

  const category = deriveCategory(feedUrl);
  if (!category) {
    console.warn(`[fetch-papers] No category detected for ${feedUrl}; returning 0 items.`);
    return [];
  }

  const apiUrl = `https://export.arxiv.org/api/query?search_query=cat:${encodeURIComponent(
    category,
  )}&start=0&max_results=${limit}&sortBy=submittedDate&sortOrder=descending`;
  console.warn(`[fetch-papers] RSS empty; falling back to API ${apiUrl}`);
  const apiResponse = await parser.parseURL(apiUrl);
  if (Array.isArray(apiResponse.items) && apiResponse.items.length) {
    return apiResponse.items.slice(0, limit);
  }

  console.warn(`[fetch-papers] API fallback also returned no items for ${category}.`);
  return [];
}

const main = async () => {
  const args = parseArgs(process.argv);
  const feeds = await loadFeedList();
  const parser = new RSSParser();
  let created = 0;

  for (const feed of feeds) {
    console.log(`[fetch-papers] Fetching ${feed}`);
    const items = await fetchItems(feed, args.limit, parser);
    console.log(`[fetch-papers] Retrieved ${items.length} items from ${feed}`);
    for (const item of items) {
      const title = item.title?.trim();
      if (!title) continue;
      const slug = toSlug(title) ?? `paper-${Date.now()}`;
      const date = new Date(item.isoDate ?? item.pubDate ?? Date.now());
      const dateISO = date.toISOString().slice(0, 10);
      const filename = path.join(OUTPUT_DIR, `${dateISO}-${slug}.md`);

      try {
        await fs.access(filename);
        continue; // already exists
      } catch {
        // file missing -> continue
      }

      const summary = sanitizeSummary(item.contentSnippet ?? item.summary ?? item.content);
      const abstract = (item.content ?? summary).trim();
      const noteContent = buildNoteContent({
        title,
        dateISO,
        link: item.link ?? "",
        summary,
        abstract,
      });

      await writePaperNote(filename, noteContent);
      created += 1;
      console.log(`[fetch-papers] Created ${filename}`);
    }
  }

  console.log(`[fetch-papers] Completed with ${created} new notes.`);
};

main().catch((error) => {
  console.error("[fetch-papers] Failed:", error);
  process.exit(1);
});
