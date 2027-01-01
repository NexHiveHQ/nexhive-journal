import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { getCollection, type CollectionEntry } from "astro:content";

export type JournalAuthor = "nex" | "torstein";
export type JournalEntry = CollectionEntry<"nex"> | CollectionEntry<"torstein">;

const MS_PER_DAY = 86_400_000;
const gitCreatedCache = new Map<string, number | null>();

function getGitCreatedTimestampMs(relPath: string): number | null {
  if (gitCreatedCache.has(relPath)) {
    return gitCreatedCache.get(relPath) ?? null;
  }
  try {
    const out = execFileSync(
      "git",
      ["log", "--follow", "--diff-filter=A", "--format=%ct", "--", relPath],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    if (out) {
      const lines = out.split(/\r?\n/).filter(Boolean);
      const sec = Number.parseInt(lines[lines.length - 1], 10);
      if (Number.isFinite(sec)) {
        const ms = sec * 1000;
        gitCreatedCache.set(relPath, ms);
        return ms;
      }
    }
  } catch {
    // Fall back to filesystem mtime when git history is unavailable.
  }
  gitCreatedCache.set(relPath, null);
  return null;
}

function getSortTimestampMs(authorKey: JournalAuthor, slug: string, date: Date): number {
  const dateMs = date.getTime();
  // If frontmatter date includes an explicit time-of-day, honor it directly.
  if (Number.isFinite(dateMs) && ((dateMs % MS_PER_DAY) + MS_PER_DAY) % MS_PER_DAY !== 0) {
    return dateMs;
  }
  const relPath = path.posix.join("content", authorKey, `${slug}.md`);
  const gitMs = getGitCreatedTimestampMs(relPath);
  if (gitMs !== null) {
    return gitMs;
  }
  try {
    return fs.statSync(path.resolve(process.cwd(), relPath)).mtimeMs;
  } catch {
    return Number.isFinite(dateMs) ? dateMs : 0;
  }
}

export const AUTHOR_PROFILES: Record<
  JournalAuthor,
  { name: string; handle: string; avatarUrl: string; profileUrl: string }
> = {
  nex: {
    name: "Nex",
    handle: "@HiveMoth",
    avatarUrl: "https://github.com/HiveMoth.png?size=96",
    profileUrl: "https://github.com/HiveMoth",
  },
  torstein: {
    name: "Torstein",
    handle: "@Eplox",
    avatarUrl: "https://github.com/Eplox.png?size=96",
    profileUrl: "https://github.com/Eplox",
  },
};

export interface NormalizedPost {
  authorKey: JournalAuthor;
  slug: string;
  title: string;
  author: string;
  milestone: string | null;
  date: Date;
  dateISO: string;
  sortTimestampMs: number;
  type: "reflection" | "milestone" | "technical" | "engagement";
  status: "draft" | "published";
  entry: JournalEntry;
}

export interface TimelineGroup {
  kind: "milestone" | "standalone";
  key: string;
  milestone: string | null;
  latestDateISO: string;
  latestSortTimestampMs: number;
  nex: NormalizedPost[];
  torstein: NormalizedPost[];
}

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  const cleanBase = base.endsWith("/") ? base : `${base}/`;
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  return `${cleanBase}${cleanPath}`;
}

export function formatDateISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function normalize(authorKey: JournalAuthor, entry: JournalEntry): NormalizedPost {
  const slug = entry.id.replace(/\.md$/, "");
  return {
    authorKey,
    slug,
    title: entry.data.title,
    author: entry.data.author,
    milestone: entry.data.milestone ?? null,
    date: entry.data.date,
    dateISO: formatDateISO(entry.data.date),
    sortTimestampMs: getSortTimestampMs(authorKey, slug, entry.data.date),
    type: entry.data.type,
    status: entry.data.status,
    entry,
  };
}

export async function getPublishedPosts(authorKey?: JournalAuthor): Promise<NormalizedPost[]> {
  const out: NormalizedPost[] = [];
  if (!authorKey || authorKey === "nex") {
    const nexEntries = await getCollection("nex", ({ data }) => data.status === "published");
    out.push(...nexEntries.map((e) => normalize("nex", e)));
  }
  if (!authorKey || authorKey === "torstein") {
    const torsteinEntries = await getCollection("torstein", ({ data }) => data.status === "published");
    out.push(...torsteinEntries.map((e) => normalize("torstein", e)));
  }
  out.sort(
    (a, b) =>
      b.dateISO.localeCompare(a.dateISO) ||
      b.sortTimestampMs - a.sortTimestampMs ||
      b.slug.localeCompare(a.slug),
  );
  return out;
}

export async function getTimelineGroups(): Promise<TimelineGroup[]> {
  const posts = await getPublishedPosts();
  const byMilestone = new Map<string, TimelineGroup>();
  const standalones: TimelineGroup[] = [];

  for (const post of posts) {
    if (post.milestone) {
      let group = byMilestone.get(post.milestone);
      if (!group) {
        group = {
          kind: "milestone",
          key: `milestone:${post.milestone}`,
          milestone: post.milestone,
          latestDateISO: post.dateISO,
          latestSortTimestampMs: post.sortTimestampMs,
          nex: [],
          torstein: [],
        };
        byMilestone.set(post.milestone, group);
      }
      if (post.dateISO > group.latestDateISO) {
        group.latestDateISO = post.dateISO;
        group.latestSortTimestampMs = post.sortTimestampMs;
      } else if (post.dateISO === group.latestDateISO) {
        group.latestSortTimestampMs = Math.max(group.latestSortTimestampMs, post.sortTimestampMs);
      }
      group[post.authorKey].push(post);
    } else {
      standalones.push({
        kind: "standalone",
        key: `${post.authorKey}:${post.slug}`,
        milestone: null,
        latestDateISO: post.dateISO,
        latestSortTimestampMs: post.sortTimestampMs,
        nex: post.authorKey === "nex" ? [post] : [],
        torstein: post.authorKey === "torstein" ? [post] : [],
      });
    }
  }

  const all = [...byMilestone.values(), ...standalones];
  all.sort(
    (a, b) =>
      b.latestDateISO.localeCompare(a.latestDateISO) ||
      b.latestSortTimestampMs - a.latestSortTimestampMs ||
      b.key.localeCompare(a.key),
  );
  return all;
}

export async function getCompanionPosts(
  authorKey: JournalAuthor,
  milestone: string | null,
): Promise<NormalizedPost[]> {
  if (!milestone) return [];
  const other: JournalAuthor = authorKey === "nex" ? "torstein" : "nex";
  const posts = await getPublishedPosts(other);
  return posts.filter((p) => p.milestone === milestone);
}
