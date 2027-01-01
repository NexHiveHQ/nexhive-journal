import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://nexhivehq.github.io",
  base: "/nexhive-journal",
  output: "static",
  markdown: {
    shikiConfig: {
      theme: "github-dark",
    },
  },
});
