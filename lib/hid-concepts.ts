import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const directory = path.join(process.cwd(), "content", "hid", "concepts");
const showDrafts = process.env.NODE_ENV === "development" || process.env.SHOW_DRAFTS === "1";

type Concept = {
  id: string;
  label: string;
  definition: string;
  related: string[];
  essayHref?: string;
  order: number;
};

export function loadHiDConcepts() {
  const entries: Concept[] = [];
  for (const file of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!file.isFile() || !file.name.endsWith(".md") || file.name.startsWith("_")) continue;
    const id = file.name.slice(0, -3);
    const { data, content } = matter(fs.readFileSync(path.join(directory, file.name), "utf8"));
    if (data.draft && !showDrafts) continue;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id === "index" || !data.title?.trim() || !content.trim()) {
      throw new Error(`Invalid concept ${file.name}. Use a lowercase slug, a title and a definition.`);
    }
    if (data.related != null && !Array.isArray(data.related)) throw new Error(`Expected a related list in ${file.name}`);
    if (data.essay && !/^\/essays\/[a-z0-9-]+(#[a-z0-9-]+)?$/.test(data.essay)) {
      throw new Error(`Invalid essay link in ${file.name}`);
    }
    entries.push({
      id,
      label: data.title.trim(),
      definition: content.trim(),
      related: data.related ?? [],
      essayHref: data.essay,
      order: data.order ?? Infinity,
    });
  }
  const ids = new Set(entries.map(entry => entry.id));
  for (const entry of entries) {
    for (const id of entry.related) {
      if (!ids.has(id)) throw new Error(`Unknown related concept "${id}" in ${entry.id}.md`);
    }
  }
  return entries.sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
}
