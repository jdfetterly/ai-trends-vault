import path from "node:path";
import { listMarkdownFiles, readNote, writeNote } from "./lib/files";
import { loadVocab, mapTopic } from "./lib/vocab";
import { toSlug, unique } from "./lib/strings";

interface Args {
  patterns: string[];
  dryRun: boolean;
  verbose: boolean;
}

const DEFAULT_PATTERNS = ["vault/AI/papers/**/*.md", "vault/AI/news/**/*.md"];

function parseArgs(argv: string[]): Args {
  const args: Args = { patterns: [], dryRun: false, verbose: false };
  const tokens = argv.slice(2);
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token === "--dry-run") {
      args.dryRun = true;
    } else if (token === "--verbose" || token === "-v") {
      args.verbose = true;
    } else if (token === "--pattern" || token === "-p") {
      const value = tokens[i + 1];
      if (value) {
        args.patterns.push(value);
        i += 1;
      }
    } else if (token.startsWith("--pattern=")) {
      args.patterns.push(token.split("=")[1]);
    } else {
      args.patterns.push(token);
    }
  }
  return args;
}

function normalizedTopicList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item : String(item)))
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof value === "string") {
    if (!value.trim()) return [];
    return [value.trim()];
  }
  return [];
}

const main = async () => {
  const args = parseArgs(process.argv);
  const patterns = args.patterns.length ? args.patterns : DEFAULT_PATTERNS;
  const files = await listMarkdownFiles(patterns);

  if (!files.length) {
    console.log("[normalize-topics] No markdown files matched the provided patterns.");
    return;
  }

  const vocab = await loadVocab("vault/AI");
  let updatedCount = 0;
  const unknownTopics = new Map<string, Set<string>>();

  for (const file of files) {
    const note = await readNote(path.resolve(file));
    const originalTopics = normalizedTopicList(note.data.topics);
    const normalizedTopics: string[] = [];
    const unknownForFile: string[] = [];

    for (const topic of originalTopics) {
      const result = mapTopic(topic, vocab);
      if (!result.recognized) {
        unknownForFile.push(result.normalized ?? toSlug(topic) ?? topic);
      }
      if (result.normalized) {
        normalizedTopics.push(result.normalized);
      }
    }

    const deduped = unique(normalizedTopics);
    const changed =
      JSON.stringify(note.data.topics ?? []) !== JSON.stringify(deduped) ||
      (!originalTopics.length && deduped.length);

    if (unknownForFile.length) {
      unknownForFile.forEach((topic) => {
        if (!unknownTopics.has(topic)) {
          unknownTopics.set(topic, new Set());
        }
        unknownTopics.get(topic)?.add(file);
      });
    }

    if (changed) {
      note.data.topics = deduped;
      if (!args.dryRun) {
        await writeNote(note);
      }
      updatedCount += 1;
      if (args.verbose) {
        console.log(`[normalize-topics] Updated topics in ${file}`);
      }
    }
  }

  console.log(
    `[normalize-topics] Processed ${files.length} files, updated ${updatedCount}.${args.dryRun ? " (dry-run)" : ""}`,
  );

  if (unknownTopics.size) {
    console.warn("[normalize-topics] Unknown topics detected:");
    for (const [topic, entries] of unknownTopics.entries()) {
      const sample = Array.from(entries).slice(0, 3).join(", ");
      console.warn(`  - ${topic}: first seen in ${sample}${entries.size > 3 ? ` (+${entries.size - 3} more)` : ""}`);
    }
  }
};

main().catch((error) => {
  console.error("[normalize-topics] Unexpected failure:", error);
  process.exit(1);
});
