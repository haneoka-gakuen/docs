import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { REGISTRY, errorEntry } from "../data/api/index.mjs";
import { AUTH } from "../data/api/i18n.mjs";
import { endpointMarkdown } from "../data/api/render.mjs";

const examples = import.meta.glob<string>("../data/*.json", { eager: true, query: "?raw", import: "default" });

function inlineJson(body: string) {
  const inputs = new Map<string, string>();
  return body.replace(/^import \{ Code \} from ['"]@astrojs\/starlight\/components['"];\n/gmu, "")
    .replace(/^import (\w+) from ['"](?:\.\.\/)+data\/([\w-]+\.json)\?raw['"];\n/gmu, (_, name, file) => {
      inputs.set(name, examples[`../data/${file}`].trim());
      return "";
    })
    .replace(/<Code code=\{(\w+)\.trim\(\)\} lang="json" \/>/gu, (tag, name) =>
      inputs.has(name) ? ["```json", inputs.get(name), "```"].join("\n") : tag);
}

export const GET: APIRoute = async () => {
  const pages = (await getCollection("docs")).filter((page) => !/^(?:zh-cn|zh-tw|ja|ko)\//u.test(page.id));
  const sections = pages.map((page) => {
    const slug = page.slug.replace(/(?:^|\/)index$/, "");
    const body = inlineJson(page.body)
      .replace(/^import \w+ from ["'](?:\.\.\/)+components\/.*\n/gmu, "")
      .replace(/^<ApiTry [^\n]*?path="([^"]+)"[^\n]*?\/>/gmu, (_, path) => "`GET https://haneoka.org" + path + "`")
      .replace(/^<Demo[^\n]+\/>\s*$/gmu, "")
      .replace(/<Endpoint id="([^"]+)"\s*\/>/gu, (_, id) => {
      const entry = REGISTRY.get(id);
      if (!entry) throw new Error(`Unknown endpoint ${id}`);
      return endpointMarkdown(entry.endpoint, "en", REGISTRY, errorEntry, AUTH);
    });
    return `# ${page.data.title}\n\nSource: https://docs.haneoka.org/${slug ? `${slug}/` : ""}\n\n${body}`;
  });
  return new Response(sections.join("\n\n---\n\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
