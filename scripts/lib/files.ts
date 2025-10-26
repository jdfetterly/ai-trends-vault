import fg from "fast-glob";
import matter, { GrayMatterFile } from "gray-matter";
import { promises as fs } from "node:fs";

export interface NoteFile {
  path: string;
  data: Record<string, any>;
  content: string;
  raw: string;
  matter: GrayMatterFile<string>;
}

export async function listMarkdownFiles(patterns: string[]): Promise<string[]> {
  if (!patterns.length) {
    return [];
  }
  return fg(patterns, { dot: false, onlyFiles: true, unique: true });
}

export async function readNote(filePath: string): Promise<NoteFile> {
  const raw = await fs.readFile(filePath, "utf8");
  const parsed = matter(raw);
  return {
    path: filePath,
    data: { ...parsed.data },
    content: parsed.content,
    raw,
    matter: parsed,
  };
}

export async function writeNote(note: NoteFile): Promise<boolean> {
  const output = matter.stringify(note.content, note.data);
  const normalized = output.endsWith("\n") ? output : `${output}\n`;
  if (normalized === note.raw) {
    return false;
  }
  await fs.writeFile(note.path, normalized, "utf8");
  note.raw = normalized;
  return true;
}
