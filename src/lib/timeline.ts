import { getCollection, type CollectionEntry } from "astro:content";

export type JournalAuthor = "nex" | "torstein";
export type JournalEntry = CollectionEntry<"nex"> | CollectionEntry<"torstein">;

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
  type: "reflection" | "milestone" | "technical" | "engagement";
  status: "draft" | "published";
  entry: JournalEntry;
}

export interface TimelineGroup {
  kind: "milestone" | "standalone";
  key: string;
  milestone: string | null;
  latestDateISO: string;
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
  out.sort((a, b) => b.dateISO.localeCompare(a.dateISO) || a.slug.localeCompare(b.slug));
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
          nex: [],
          torstein: [],
        };
        byMilestone.set(post.milestone, group);
      }
      if (post.dateISO > group.latestDateISO) {
        group.latestDateISO = post.dateISO;
      }
      group[post.authorKey].push(post);
    } else {
      standalones.push({
        kind: "standalone",
        key: `${post.authorKey}:${post.slug}`,
        milestone: null,
        latestDateISO: post.dateISO,
        nex: post.authorKey === "nex" ? [post] : [],
        torstein: post.authorKey === "torstein" ? [post] : [],
      });
    }
  }

  const all = [...byMilestone.values(), ...standalones];
  all.sort((a, b) => b.latestDateISO.localeCompare(a.latestDateISO) || a.key.localeCompare(b.key));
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
