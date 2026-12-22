import { DomUtils, parseDocument } from "htmlparser2";

export const publication = "https://fieldnotes.rbgriggs.com/";
export const feed = publication + "feed.xml";

type Post = {
  href: string;
  title: string;
  author: string;
  published: number;
  version: number;
  excerpt: string;
};

const sentences = new Intl.Segmenter("en", { granularity: "sentence" });
const clean = (s: string) => s.replace(/\s+/g, " ").trim();

export function parseFieldNotes(xml: string) {
  const rss = parseDocument(xml, { xmlMode: true });
  const posts = new Map<string, Post>();
  for (const item of DomUtils.getElementsByTagName("item", rss)) {
    const field = (name: string) =>
      clean(DomUtils.textContent(DomUtils.getElementsByTagName(name, item.children, false, 1)));
    const href = field("link");
    if (!href.startsWith(publication + "t/") || field("blyg:kind") !== "thread") continue;

    // Blygger includes a separate item for each revision. An edit shouldn't
    // move an older post ahead of a new one.
    const id = field("blyg:id") || href;
    const version = Number(field("blyg:version")) || 0;
    if ((posts.get(id)?.version ?? -1) >= version) continue;
    const published = Date.parse(field("blyg:created") || field("pubDate"));
    if (!Number.isFinite(published)) continue;

    // The RSS title can include the byline and opening paragraph. Extract
    // only plain text from the article and let React escape it.
    const article = parseDocument(field("description"));
    const heading = DomUtils.getElementsByTagName("h1", article, true, 1);
    const title = clean(DomUtils.textContent(heading)) || field("title");
    if (!title) continue;
    const author = field("dc:creator");
    const lead = DomUtils.getElementsByTagName("p", article)
      .map(p => clean(DomUtils.textContent(p)))
      .find(p => p && p !== title && p.replace(/\s/g, "") !== author.replace(/\s/g, ""));
    const first = sentences.segment(lead ?? "").containing(0)?.segment.trim() ?? "";
    const excerpt = first.length <= 190 ? first : first.slice(0, 187).replace(/\s+\S*$/, "") + "…";
    posts.set(id, { href, title, author, published, version, excerpt });
  }
  return [...posts.values()].sort((a, b) => b.published - a.published).slice(0, 3);
}

export async function latestFieldNotes() {
  try {
    const response = await fetch(feed, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("RSS unavailable");
    return parseFieldNotes(await response.text());
  } catch {
    console.warn("Field Notes RSS unavailable. Showing the publication link.");
    return [];
  }
}
