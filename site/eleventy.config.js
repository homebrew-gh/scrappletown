import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import markdownIt from "markdown-it";
import { readFileSync } from "node:fs";

const site = JSON.parse(readFileSync("./src/_data/site.json", "utf8"));

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });
  eleventyConfig.ignores.add("src/static/**");
  // The editor at /admin/: its page and settings, plus Sveltia CMS itself (no source maps).
  eleventyConfig.addPassthroughCopy("src/admin");
  eleventyConfig.ignores.add("src/admin/**");
  eleventyConfig.addPassthroughCopy(
    { "node_modules/@sveltia/cms/dist": "admin/cms" },
    { filter: ["**/*.js", "!**/*.map", "!sveltia-cms-sw.js", "!sveltia-cms.mjs"] },
  );
  // Mockup only: SITE_STAGE=later also builds the 3D printing and Projects sections, with example entries.
  eleventyConfig.addGlobalData("later", process.env.SITE_STAGE === "later");
  eleventyConfig.addGlobalData("year", () => new Date().getFullYear());

  // Posts with `draft: true` are built by `npm start` (so you can preview them) but left out
  // of the published site.
  const isServe = process.env.ELEVENTY_RUN_MODE === "serve";
  eleventyConfig.addPreprocessor("drafts", "md,njk,html", (data) => {
    if (data.draft && !isServe) return false;
  });

  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/blog/*.md").sort((a, b) => b.date - a.date),
  );
  eleventyConfig.addCollection("updates", (api) =>
    api.getFilteredByGlob("src/updates/*.md").sort((a, b) => b.date - a.date),
  );
  // Posts and updates together, newest first: the home page feed, /blog/ and /feed.xml.
  eleventyConfig.addCollection("stream", (api) =>
    api.getFilteredByGlob(["src/blog/*.md", "src/updates/*.md"]).sort((a, b) => b.date - a.date),
  );
  eleventyConfig.addCollection("projects", (api) =>
    api.getFilteredByGlob("src/projects/*.md").sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99)),
  );

  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }),
  );
  const markdown = markdownIt();
  eleventyConfig.addFilter("inlineMarkdown", (text) => markdown.renderInline(text));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("head", (arr, n) => arr.slice(0, n));
  eleventyConfig.addFilter("where", (items, key, value) => items.filter((i) => i.data[key] === value));
  // Stream items whose `projects:` front matter names any of the given project pages.
  eleventyConfig.addFilter("taggedProject", (items, projects) => {
    const slugs = new Set(projects.map((p) => p.fileSlug));
    return items.filter((i) => (i.data.projects || []).some((s) => slugs.has(s)));
  });
  eleventyConfig.addFilter("absolute", (path) => new URL(path, site.url).href);

  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "stream", limit: 30 },
    metadata: {
      language: "en",
      title: site.title,
      subtitle: site.description,
      base: site.url,
      author: { name: site.author },
    },
  });

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
