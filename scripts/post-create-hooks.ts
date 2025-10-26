import { execFile } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { formatClusterId, toISODateString } from "./lib/dates";
import { listMarkdownFiles, readNote, writeNote } from "./lib/files";
import { toSlug, unique } from "./lib/strings";

const exec = promisify(execFile);

interface Args {
  files: string[];
  gitRange?: string;
  all: boolean;
  dryRun: boolean;
  verbose: boolean;
}

const DEFAULT_PATTERNS = ["vault/AI/papers/**/*.md", "vault/AI/news/**/*.md"];

function parseArgs(argv: string[]): Args {
  const args: Args = { files: [], all: false, dryRun: false, verbose: false };
  const tokens = argv.slice(2);
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token === "--dry-run") {
      args.dryRun = true;
    } else if (token === "--verbose" || token === "-v") {
      args.verbose = true;
    } else if (token === "--all") {
      args.all = true;
    } else if (token === "--git") {
      const value = tokens[i + 1];
      if (value && !value.startsWith("--")) {
        args.gitRange = value;
        i += 1;
      } else {
        args.gitRange = "HEAD";
      }
    } else if (token.startsWith("--git=")) {
      args.gitRange = token.split("=")[1] || "HEAD";
    } else if (token === "--files") {
      while (tokens[i + 1] && !tokens[i + 1].startsWith("--")) {
        args.files.push(tokens[i + 1]);
        i += 1;
      }
    } else if (token.startsWith("--")) {
      // unrecognized flag -> ignore for now
    } else {
      args.files.push(token);
    }
  }
  return args;
}

async function filesFromGit(range?: string): Promise<string[]> {
  try {
    const diffArgs = ["diff", "--name-only", "--diff-filter=AM"];
    if (range && range !== "HEAD") {
      diffArgs.push(range);
    } else if (range === "HEAD") {
      diffArgs.push("HEAD");
    }
    const { stdout } = await exec("git", diffArgs);
    return stdout
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.endsWith(".md"));
  } catch (error) {
    console.warn(`[post-create-hooks] Unable to read git diff (${(error as Error).message}).`);
    return [];
  }
}

function ensureStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item : String(item)))
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  return [];
}

function detectBucket(value: unknown, filePath: string): "papers" | "news" {
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "papers" || normalized === "news") {
      return normalized;
    }
  }
  const lower = filePath.toLowerCase();
  if (lower.includes("/papers/")) return "papers";
  if (lower.includes("\\papers\\")) return "papers";
  if (lower.includes("/news/")) return "news";
  if (lower.includes("\\news\\")) return "news";
  return "papers";
}

function parseDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return null;
}

function scoreForBucket(bucket: string): number {
  const base = bucket === "news" ? 0.4 : 0.5;
  return Math.min(1, Math.max(0, base));
}

async function resolveFiles(args: Args): Promise<string[]> {
  const gitFiles = args.gitRange ? await filesFromGit(args.gitRange) : [];
  const manualFiles = args.files;
  const patterns = args.all || (!manualFiles.length && !gitFiles.length) ? DEFAULT_PATTERNS : [];
  const globbed = patterns.length ? await listMarkdownFiles(patterns) : [];
  const merged = unique([...manualFiles, ...gitFiles, ...globbed]);
  return merged.filter(Boolean);
}

const main = async () => {
  const args = parseArgs(process.argv);
  const files = await resolveFiles(args);
  if (!files.length) {
    console.log("[post-create-hooks] No files to process.");
    return;
  }

  let updatedCount = 0;
  const warnings: string[] = [];

  for (const relativePath of files) {
    const filePath = path.resolve(relativePath);
    let stats;
    try {
      stats = await fs.stat(filePath);
    } catch {
      continue;
    }
    if (!stats.isFile()) continue;

    const note = await readNote(filePath);
    let changed = false;

    const bucket = detectBucket(note.data.bucket, filePath);
    if (note.data.bucket !== bucket) {
      note.data.bucket = bucket;
      changed = true;
    }

    if (note.data.type !== "article") {
      note.data.type = "article";
      changed = true;
    }

    const parsedDate = parseDate(note.data.date) ?? stats.birthtime ?? stats.mtime ?? new Date();
    const isoDate = toISODateString(parsedDate);
    if (note.data.date !== isoDate) {
      note.data.date = isoDate;
      changed = true;
    }

    const topics = ensureStringArray(note.data.topics);
    const topicsChanged =
      !Array.isArray(note.data.topics) ||
      JSON.stringify(note.data.topics) !== JSON.stringify(topics);
    note.data.topics = topics;
    if (topicsChanged) {
      changed = true;
    }

    if (!topics.length) {
      warnings.push(`Missing topics in ${relativePath}`);
    }

    const entities = ensureStringArray(note.data.entities);
    const entitiesChanged =
      !Array.isArray(note.data.entities) ||
      JSON.stringify(note.data.entities) !== JSON.stringify(entities);
    note.data.entities = entities;
    if (entitiesChanged) {
      changed = true;
    }

    const authors = ensureStringArray(note.data.authors);
    const authorsChanged =
      !Array.isArray(note.data.authors) ||
      JSON.stringify(note.data.authors) !== JSON.stringify(authors);
    note.data.authors = authors;
    if (authorsChanged) {
      changed = true;
    }

    const summaryValue = typeof note.data.summary === "string" ? note.data.summary : "";
    if (note.data.summary !== summaryValue) {
      note.data.summary = summaryValue;
      changed = true;
    }

    const rawScore = typeof note.data.signal_score === "number" ? note.data.signal_score : scoreForBucket(bucket);
    const normalizedScore = Math.min(1, Math.max(0, Number(rawScore.toFixed(2))));
    if (note.data.signal_score !== normalizedScore) {
      note.data.signal_score = normalizedScore;
      changed = true;
    }

    const primaryTopicSlug = toSlug(topics[0]) ?? bucket;
    const dateForCluster = new Date(`${isoDate}T00:00:00Z`);
    const clusterId = formatClusterId(dateForCluster, primaryTopicSlug ?? "general");
    if (note.data.cluster_id !== clusterId) {
      note.data.cluster_id = clusterId;
      changed = true;
    }

    if (changed) {
      if (!args.dryRun) {
        await writeNote(note);
      }
      updatedCount += 1;
      if (args.verbose) {
        console.log(`[post-create-hooks] Updated ${relativePath}`);
      }
    }
  }

  console.log(
    `[post-create-hooks] Processed ${files.length} files, updated ${updatedCount}.${args.dryRun ? " (dry-run)" : ""}`,
  );

  if (warnings.length) {
    console.warn("[post-create-hooks] Warnings:");
    warnings.slice(0, 10).forEach((message) => console.warn(`  - ${message}`));
    if (warnings.length > 10) {
      console.warn(`  ...and ${warnings.length - 10} more.`);
    }
  }
};

main().catch((error) => {
  console.error("[post-create-hooks] Unexpected failure:", error);
  process.exit(1);
});
