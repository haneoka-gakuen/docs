import { getCollection } from "astro:content";
import type { APIRoute } from "astro";

export const GET: APIRoute = async () => {
  const pages = (await getCollection("docs")).filter((page) => !/^(?:zh-cn|zh-tw|ja|ko)\//u.test(page.id));
  const links = pages.map((page) => {
    const slug = page.slug.replace(/(?:^|\/)index$/, "");
    return `- [${page.data.title}](https://docs.haneoka.org/${slug ? `${slug}/` : ""}): ${page.data.description || ""}`;
  });
  return new Response([
    "# Haneoka Docs",
    "> Public API contracts and standalone JavaScript embeds for Our Notes catalogs, stories, charts, scenes, Sonolus and community integrations.",
    "",
    "## Machine-readable contract",
    "- [Start here](https://haneoka.org/api/v1): Catalogs, examples, game regions and embeddable modules.",
    "- [Available data](https://haneoka.org/api/v1/catalog): Follow each index or entity URL. Add ?server=jp for Japanese game data.",
    "- [Site pages](https://haneoka.org/llms.txt): Cite the canonical page in the requested language. Keep the game region and observation time with a ranking.",
    "- [OpenAPI 3.1](https://docs.haneoka.org/openapi.json): Routes, request parameters, response schemas and authentication requirements.",
    "- [Complete documentation](https://docs.haneoka.org/llms-full.txt): All English guides in one text document.",
    "",
    "## Guides",
    ...links,
    "",
  ].join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
