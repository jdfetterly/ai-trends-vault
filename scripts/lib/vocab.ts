import { promises as fs } from "node:fs";
import path from "node:path";
import { toSlug } from "./strings";

export interface Vocab {
  canonical: Set<string>;
  synonyms: Map<string, string>;
}

export async function loadVocab(vaultRoot = "vault/AI"): Promise<Vocab> {
  const vocabPath = path.resolve(vaultRoot, "config/vocab.md");
  const text = await fs.readFile(vocabPath, "utf8");
  const canonical = new Set<string>();
  const synonyms = new Map<string, string>();

  enum Section {
    None,
    Canonical,
    Synonyms,
  }

  let section = Section.None;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith("#")) {
      if (line.toLowerCase().includes("canonical topics")) {
        section = Section.Canonical;
      } else if (line.toLowerCase().includes("synonyms")) {
        section = Section.Synonyms;
      } else {
        section = Section.None;
      }
      continue;
    }

    if (section === Section.Canonical) {
      line
        .split(",")
        .map((token) => toSlug(token))
        .filter((token): token is string => Boolean(token))
        .forEach((token) => canonical.add(token));
    } else if (section === Section.Synonyms && line.includes("->")) {
      const [fromRaw, toRaw] = line.split("->").map((segment) => segment.trim());
      const from = toSlug(fromRaw);
      const to = toSlug(toRaw);
      if (from && to) {
        synonyms.set(from, to);
        canonical.add(to);
      }
    }
  }

  return { canonical, synonyms };
}

export function mapTopic(topic: string, vocab: Vocab): {
  normalized?: string;
  recognized: boolean;
  reason?: string;
} {
  const slug = toSlug(topic);
  if (!slug) {
    return { recognized: false, reason: "empty-topic" };
  }
  const viaSynonym = vocab.synonyms.get(slug);
  if (viaSynonym) {
    return { normalized: viaSynonym, recognized: true };
  }
  if (vocab.canonical.has(slug)) {
    return { normalized: slug, recognized: true };
  }
  return { normalized: slug, recognized: false };
}
