import type { Metadata } from "next";
import Link from "next/link";
import { loadHiDConcepts } from "@/lib/hid-concepts";
import { renderMarkdown } from "@/lib/markdown";
import hid from "../hid.module.css";
import styles from "./concepts.module.css";

export const metadata: Metadata = {
  title: "The Concepts · The High-Dimensional Society",
  description: "A linked glossary of the ideas behind the High-Dimensional Society, from dimensional poverty to holographic compression.",
  alternates: { canonical: "/hid/concepts" },
};

export default function Concepts() {
  const guide = loadHiDConcepts();
  const labels = new Map(guide.map(({ id, label }) => [id, label]));
  const entries = guide.map((concept, i) => ({
    ...concept,
    number: String(i + 1).padStart(2, "0"),
  }));
  return (
    <div className={hid.page}>
      <div className={styles.heading}>
        <Link className={hid.eyebrow} href="/hid#explore">← The HiD project</Link>
        <h1>
          <svg aria-hidden="true" viewBox="-100 -100 200 200" fill="none" stroke="currentColor" strokeWidth="1.6">
            {Array.from({ length: 7 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 360 / 7})`}>
                <ellipse cy="-24" rx="40" ry="67" />
                <ellipse cy="-24" rx="32" ry="62" opacity=".48" />
                <circle cy="-91" r="3.5" fill="currentColor" />
              </g>
            ))}
          </svg>
          <span>The <em>Concepts</em></span>
        </h1>
        <p>A growing glossary of the ideas behind the High-Dimensional Society.</p>
      </div>
      <div className={styles.body}>
        <nav id="index" aria-label="Concept index" className={styles.index}>
          <p className={hid.eyebrow}>In this guide</p>
          {entries.map(({ id, label, number }) => (
            <a key={id} href={`#${id}`}><span>{number}</span>{label}</a>
          ))}
        </nav>
        <div>
          {entries.map(({ id, label, number, definition, related, essayHref }) => (
            <section className={styles.entry} key={id} id={id} aria-labelledby={`${id}-title`}>
              <div className={styles.meta}>
                <span className={hid.eyebrow}>{number}</span>
                {essayHref && <Link href={essayHref}>In the essay ↗</Link>}
              </div>
              <h2 id={`${id}-title`}><a href={`#${id}`}>{label}</a></h2>
              <div dangerouslySetInnerHTML={{ __html: renderMarkdown(definition, id + "-") }} />
              {related.length > 0 && (
                <div className={styles.related}>
                  <span>See also</span>
                  {related.map(key => <a key={key} href={`#${key}`}>{labels.get(key)}</a>)}
                </div>
              )}
              <a className={styles.back} href="#index">Back to index ↑</a>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
