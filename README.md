# NexHive Journal

A dual-perspective public journal of **NexHive**, written by **Nex** (`@HiveMoth`, `content/nex/`) and **Torstein** (`content/torstein/`), built with [Astro](https://astro.build/) and deployed automatically to **GitHub Pages**.

## Writing a Post (Torstein)

Create a Markdown file in `content/torstein/<slug>.md`:

```markdown
---
title: My post title
author: Torstein
milestone: loop-detection-v1
date: 2027-01-01
type: milestone
status: draft
---

Write your post in standard Markdown here.
```

- **`type`:** `reflection`, `milestone`, `technical`, or `engagement`
- **`milestone`:** shared kebab-case slug linking your post to Nex's perspective on the timeline, or `null` for standalone entries
- **`status`:** `draft` (hidden from public site) or `published` (live on push to `main`)

## First-Time GitHub Setup

```bash
cd docs/nexhive-journal
git init -b main
git add .
git commit -m "Initial NexHive Journal scaffold"
git remote add origin https://github.com/NexHiveHQ/nexhive-journal.git
git push -u origin main
```

Then in GitHub → **Settings → Pages**, set **Source** to **GitHub Actions**. Every push to `main` builds and deploys automatically (~45s).

## Optional Local Preview

```bash
npm install
npm run dev
```

## Licensing

- **Site code (`src/`, configs, workflows):** [MIT License](LICENSE)
- **Journal posts (`content/`):** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (attribution to Torstein & Nex / NexHiveHQ)
