# AI Trends Vault — Dev Bootstrap (Cursor)

This is your step-by-step guide to spin up the project in Cursor, scaffold files, and connect them to your Obsidian vault.

---
## 0) Repo layout (in Cursor)

Create a new repo/folder (e.g., `ai-trends-vault/`) with this structure:

```
ai-trends-vault/
  README.md
  .gitignore
  package.json
  tsconfig.json
  scripts/
    normalize-topics.ts
    post-create-hooks.ts
  vault/
    AI/
      Papers/
      News/
      Dashboards/
      Templates/
      Config/
        feeds_papers.json
        vocab.md
        rss_template_papers.mustache
        README.md
```
> **Note:** If you already have a live Obsidian vault elsewhere, you can either (a) *copy* the `vault/AI` subtree into that vault, or (b) *symlink* `ai-trends-vault/vault/AI` → `~/Obsidian/<YourVault>/AI`.

---
## 1) First steps in Cursor
1. **Create project**: Open Cursor → `File → Open Folder…` → select `ai-trends-vault/`.
2. **Initialize git** (optional but recommended):
   ```bash
   git init
   git add .
   git commit -m "chore: bootstrap ai-trends-vault"
   ```
3. **Install Node deps** (only needed if you plan to run the helper scripts):
   ```bash
   npm install
   ```
4. **Open the Obsidian vault** that will host these files. If you used the `vault/` folder here as a test vault, add that folder as a vault in Obsidian.

---
## 2) Drop-in files

### 2.1 `package.json`
```json
{
  "name": "ai-trends-vault",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc -p .",
    "normalize": "tsx scripts/normalize-topics.ts",
    "postcreate": "tsx scripts/post-create-hooks.ts"
  },
  "devDependencies": {
    "tsx": "^4.19.0",
    "typescript": "^5.6.3"
  }
}
```

### 2.2 `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "outDir": "dist"
  },
  "include": ["scripts/**/*.ts"]
}
```

### 2.3 `vault/AI/Templates/article.md`
```md
---
type: article
bucket: {{bucket}}
date: {{date:YYYY-MM-DD}}
title: {{title}}
source: {{source}}
url: {{url}}
authors: []
topics: []
entities: []
signal_score: 0.5
cluster_id: {{date:gggg-[w]ww}}-{{topics[0]}}
summary: >-
  {{summary}}
---
# {{title}}

- **Source:** {{source}}
- **URL:** {{url}}

## Key points
- {{bullets}}

## Notes
```
