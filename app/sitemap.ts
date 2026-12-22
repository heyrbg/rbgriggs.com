import type { MetadataRoute } from "next";
import { loadEssays, loadNotes } from "@/lib/corpus.mjs";
import { loadProjects } from "@/lib/projects.mjs";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const essays = loadEssays();
  const latest = essays[0]?.date;
  const pages = ["", "/hid", "/hid/concepts", "/essays", "/notes", "/philosophy", "/software", "/about", "/work-with-me", "/for-ai"].map((p) => ({
    url: `${site.url}${p}`,
    lastModified: latest,
  }));
  const essayPages = essays.flatMap((e) => [
    { url: `${site.url}/essays/${e.slug}`, lastModified: e.date },
    { url: `${site.url}/essays/${e.slug}.md`, lastModified: e.date },
  ]);
  const notePages = loadNotes().flatMap((n) => [
    { url: `${site.url}/notes/${n.slug}`, lastModified: n.date },
    { url: `${site.url}/notes/${n.slug}.md`, lastModified: n.date },
  ]);
  const projectPages = loadProjects().map((p) => ({ url: `${site.url}/projects/${p.slug}`, lastModified: latest }));
  const machine = ["/llms.txt", "/llms-full.txt", "/concepts.md", "/about.md", "/corpus.json"].map((p) => ({
    url: `${site.url}${p}`,
    lastModified: latest,
  }));
  return [...pages, ...essayPages, ...notePages, ...projectPages, ...machine];
}
