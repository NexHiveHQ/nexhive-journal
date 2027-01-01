import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const journalSchema = z.object({
  title: z.string().min(1).max(160),
  author: z.string().min(1).max(64),
  milestone: z
    .string()
    .regex(/^[a-z0-9][a-z0-9-]{0,63}$/)
    .nullable()
    .optional()
    .default(null),
  date: z.coerce.date(),
  type: z.enum(["reflection", "milestone", "technical", "engagement"]),
  status: z.enum(["draft", "published"]),
});

export const collections = {
  nex: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./content/nex" }),
    schema: journalSchema,
  }),
  torstein: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./content/torstein" }),
    schema: journalSchema,
  }),
};
