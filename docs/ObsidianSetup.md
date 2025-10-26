# Obsidian Setup — Directory Guidance

This guide explains how to align your Cursor repo with your Obsidian vault so automation outputs (papers/news notes) show up instantly in Obsidian.

---

## TL;DR
You don’t need to duplicate the entire repository inside Obsidian. You have three options to expose the **AI/** folders to Obsidian. The recommended approach is **Option 1**.

---

## Option 1 — Use the `repo/vault` folder as your Obsidian vault (recommended)

**What:** Point Obsidian directly at your repo’s `vault/` folder so Obsidian and Cursor operate on the same files.

**Steps**
1. In Cursor, keep your structure with `vault/AI/...`.
2. Open Obsidian → **Open folder as vault** → select `ai-trends-vault/vault` (the `vault/` folder, not the repo root).
3. Obsidian will create a `.obsidian/` folder inside `vault/` — that’s expected.
4. (Optional) Add this to `.gitignore` if you don’t want Obsidian config tracked:
   ```
   vault/.obsidian/
   ```

**Pros**
- Single source of truth; scripts and plugins write to the same place Obsidian reads.
- Easiest to automate and debug.

**Cons**
- Your repo will contain Obsidian’s config folder.

---

## Option 2 — Keep your existing Obsidian vault; link it to the repo via symlink

**What:** Keep your main vault where it is, and expose `repo/vault/AI` inside that vault via a symbolic link.

**Steps (macOS/Linux example)**
1. Keep the Cursor repo structure as-is.
2. In your existing Obsidian vault (e.g., `~/Documents/Obsidian/MainVault/`), create a symlink:
   ```bash
   ln -s ~/Projects/ai-trends-vault/vault/AI ~/Documents/Obsidian/MainVault/AI
   ```
3. Verify the `AI` folder appears in Obsidian’s file tree; creating a note there should appear in the repo.

**Pros**
- Keeps your primary vault intact and uncluttered.
- Lets you reference the new AI content alongside your other notes.

**Cons**
- Requires symlink setup (and slightly different commands on Windows).

---

## Option 3 — Copy the `vault/AI` tree into your existing vault (manual copy)

**What:** One-time copy of the `AI` folder into your current vault.

**Steps**
1. Copy `ai-trends-vault/vault/AI/` → `<YourExistingVault>/AI/`.
2. Update RSS/Daily News Briefing plugin output paths to target `<YourExistingVault>/AI/...`.
3. If you use the helper scripts in the repo, update their paths (`ROOT = ...`) to point to the live vault.

**Pros**
- Quick for a static trial.

**Cons**
- Easy to drift out of sync; automation in the repo won’t update the copied vault unless you reconfigure paths.

---

## Recommended Path

Use **Option 1** while you’re building and testing. It’s clean, predictable, and minimizes configuration overhead.

---

## Sanity Checklist

- **Obsidian vault root** is `ai-trends-vault/vault` (or the symlinked path in Option 2).
- In Obsidian’s sidebar you can see: `AI/Papers`, `AI/News`, `AI/Dashboards`, `AI/Templates`, `AI/Config`.
- Creating a note in `AI/Papers` from Obsidian appears in the repo under `vault/AI/Papers` in Cursor.
- After running your RSS/Daily News Briefing jobs, new notes show up under the expected `AI/` subfolders and render in the dashboard.

---

## Troubleshooting

- **I opened the repo root by mistake:** Re-open the vault in Obsidian and select the **`vault/`** subfolder specifically.
- **Templates aren’t applied:** Re-check plugin settings; ensure paths like `AI/Config/rss_template_papers.mustache` are correct.
- **Dataview doesn’t render:** Confirm the Dataview plugin is installed and enabled in this vault.
- **No new related suggestions:** Run Smart Connections’ **Reindex** after the first batch of notes is created.
