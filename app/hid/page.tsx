import type { Metadata } from "next";
import Link from "next/link";
import { getEssay } from "@/lib/corpus.mjs";
import { site } from "@/lib/site";
import { Layers, Mark } from "./illustrations";
import { feed, latestFieldNotes, publication } from "./field-notes";
import styles from "./hid.module.css";

const title = "The High-Dimensional Society";
const description = "An essay, a speculative novel and an experiment in how AI might help people coordinate at scale without flattening their differences.";
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "America/New_York" });

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/hid", types: { "application/rss+xml": feed } },
  openGraph: { title, description, url: "/hid", siteName: site.name, type: "website" },
  twitter: { card: "summary", title, description },
};

const paths = [
  {
    name: "The idea",
    text: "What if the biggest opportunity for AI is to make it possible for us to be more fully human at scale?",
    href: "/essays/the-high-dimensional-society",
    label: "Read the essay",
    mark: "idea",
  },
  {
    name: "The Concepts",
    text: "A guide to the language of HiD and how its ideas connect, from dimensional poverty to holographic compression.",
    href: "/hid/concepts",
    label: "Explore the concepts",
    mark: "concepts",
  },
  {
    name: "The novel",
    text: "A speculative novel that offers a positive vision for AI by imagining everyday life in a high-dimensional society.",
    href: "/projects/the-high-dimensional-society",
    label: "About the novel",
    mark: "novel",
  },
  {
    name: "The experiment",
    text: "What can coordinating AI agents teach us about the protocols we’d need to run a high-dimensional society?",
    href: publication,
    label: "Read Field Notes",
    mark: "experiment",
  },
] as const;

const reading = ["infinite-dimensionality", "the-plurality-a-better-myth-for-ai"].map(getEssay);

function Arrow({ direction = "right" }: { direction?: "right" | "out" }) {
  return (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.45">
      <path transform={`rotate(${{ right: 0, out: -45 }[direction]} 10 10)`} d="M2 10h15m-6-6 6 6-6 6" />
    </svg>
  );
}

export default async function HiD() {
  const posts = await latestFieldNotes();
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="hid-title">
        <div className={styles.intro}>
          <p className={styles.eyebrow}><span aria-hidden="true" />The HiD project</p>
          <h1 id="hid-title">The High-Dimensional <em>Society</em></h1>
          <p className={styles.question}>Can we coordinate at the scale of a planet without losing what makes each of us different?</p>
        </div>
        <Layers />
      </section>

      <section className={styles.paths} id="explore" aria-label="Explore the project">
        {paths.map(path => (
          <div key={path.name} className={styles.path}>
            <Mark type={path.mark} />
            <h2>{path.name}</h2>
            <p>{path.text}</p>
            {path.href === publication
              ? <a href={publication}>{path.label} <Arrow direction="out" /></a>
              : <Link href={path.href}>{path.label} <Arrow /></Link>}
          </div>
        ))}
      </section>

      <section className={styles.notes} id="experiment" aria-labelledby="notes-title">
        <div className={styles.notesHeader}>
          <h2 id="notes-title">Latest from Field Notes</h2>
          <a href={publication}>All posts <Arrow direction="out" /></a>
        </div>
        {posts.length ? (
          <ul>
            {posts.map(post => (
              <li key={post.href}>
                <div className={styles.byline}>
                  <time dateTime={new Date(post.published).toISOString()}>{date.format(post.published)}</time>
                  <span>{post.author}</span>
                </div>
                <div>
                  <h3><a href={post.href}>{post.title} <Arrow direction="out" /></a></h3>
                  {post.excerpt && <p>{post.excerpt}</p>}
                </div>
              </li>
            ))}
          </ul>
        ) : <p>Visit <a href={publication}>High Dimensional Field Notes</a> for the latest posts.</p>}
      </section>

      <section className={styles.research} aria-labelledby="research-title">
        <h2 id="research-title">Research &amp; projects</h2>
        <ul>
          {reading.map(essay => essay && (
            <li key={essay.slug}>
              <span className={styles.eyebrow}>Essay</span>
              <Link href={`/essays/${essay.slug}`}>{essay.title} <Arrow /></Link>
              <span>{essay.subtitle}</span>
            </li>
          ))}
          <li>
            <span className={styles.eyebrow}>Protocol</span>
            <span>Carapace</span>
            <span>How might personal agents help two people discover a shared interest neither thought to search for?</span>
          </li>
        </ul>
      </section>

      <section className={styles.join} aria-labelledby="join-title">
        <h2 id="join-title">Join the conversation</h2>
        <p>Where does a number stand in for something harder to describe in your work? I’d love to hear an example.</p>
        <div className={styles.actions}>
          <a href={`mailto:${site.email}?subject=The%20HiD%20project`}>Write to me <Arrow direction="out" /></a>
          <a href={feed}>Field Notes RSS <Arrow direction="out" /></a>
        </div>
      </section>
    </div>
  );
}
