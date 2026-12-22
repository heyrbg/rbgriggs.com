import styles from "./hid.module.css";

// Project the same coordinates onto three surfaces. The dashed lines trace a
// single location through all three, even where their heights disagree.
const layers = [
  { color: "var(--plum)", peaks: [[-.47, .13, 86], [.51, -.49, 55], [.28, .42, -31]] },
  { color: "var(--ochre)", peaks: [[.4, -.16, 88], [-.59, -.5, 47], [-.42, .5, -20]] },
  { color: "var(--teal)", peaks: [[-.5, .46, 48], [.55, .6, 71], [0, -.42, -34]] },
];

function point(layer: number, u: number, v: number) {
  const z = layers[layer].peaks.reduce((sum, [x, y, height]) =>
    sum + height * Math.exp(-4.8 * (u - x) ** 2 - 4 * (v - y) ** 2), 0);
  return [300 + 158 * u - 110 * v, 132 + layer * 106 + 47 * u + 62 * v - z + 11 * Math.sin(4 * u + 3 * v + layer)];
}

function surface(layer: number) {
  const xy = (u: number, v: number) => point(layer, u, v).map(n => Math.round(n * 10) / 10).join(",");
  const steps = 32;
  const line = (fixed: number, across: boolean, reverse = false) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const t = (reverse ? -1 : 1) * (2 * i / steps - 1);
      return across ? xy(t, fixed) : xy(fixed, t);
    }).join(" ");
  const outline = "M" + [line(-1, true), line(1, false), line(1, true, true), line(-1, false, true)].join(" ") + "Z";
  const grid = (count: number, across: boolean) =>
    Array.from({ length: count - 1 }, (_, i) => "M" + line(2 * (i + 1) / count - 1, across)).join("");
  return { outline, lines: grid(40, true), cross: grid(28, false) };
}

const markers = [[-.5, .15], [.43, -.2], [.6, .65], [-.85, -.6]];

export function Layers() {
  return (
    <svg className={styles.layers} viewBox="0 0 600 480" aria-hidden="true" fill="none">
      {[2, 1, 0].map(i => {
        const { outline, lines, cross } = surface(i);
        return (
          <g key={i} stroke={layers[i].color}>
            <path d={outline} fill="var(--bg)" fillOpacity=".84" strokeWidth="1.2" />
            <path d={outline} fill={layers[i].color} fillOpacity=".055" stroke="none" />
            <path d={lines} strokeWidth=".95" />
            <path d={cross} strokeWidth=".7" opacity=".64" />
          </g>
        );
      })}
      {markers.map(([u,v]) => {
        const [x, y] = point(0, u, v);
        return (
          <g key={u}>
            <path d={`M${x} ${y - 25} V${point(2, u, v)[1] + 26}`} stroke="var(--text)" strokeDasharray="2 4" opacity=".62" />
            {layers.map(({color}, i) => (
              <circle key={color} cx={x} cy={point(i, u, v)[1]} r="4.6" fill={color} stroke="var(--bg)" strokeWidth="1.5" />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function Mark({ type }: { type: "idea" | "concepts" | "novel" | "experiment" }) {
  return (
    <svg width="60" height="50" viewBox="0 0 60 50" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
      {type === "idea" && [0, 30, 60, 90, 120, 150].map(a =>
        <ellipse key={a} cx="25" cy="25" rx="22" ry="10" transform={`rotate(${a} 25 25)`} />
      )}
      {type === "concepts" && [0, 120, 240].map(angle => (
        <g key={angle} transform={`rotate(${angle} 26 27)`}>
          <circle cx="26" cy="16" r="14" />
          <circle cx="26" cy="12" r="2.2" fill="currentColor" />
        </g>
      ))}
      {type === "novel" && <>
        <path d="M27 42C22 38 13 36 2 37V10L6 10M27 42C32 38 41 36 52 37V10L48 10" />
        {[0, 1, 2].map(i => <path key={i} d={`M27 42Q${18+i*2} ${33-i*3} ${6+i*4} ${33-i*3}v-27Q22 ${7-i*3} 27 15Q32 ${7-i*3} ${48-i*4} ${6-i*3}v27Q${36-i*2} ${33-i*3} 27 42Z`} />)}
        <path d="M27 15V42" />
      </>}
      {type === "experiment" && <>
        <path d="M5 17 25 5 47 15 43 38 19 44 5 17 29 25 47 15 19 44 25 5 29 25 43 38 5 17" />
        {[[5,17],[25,5],[47,15],[43,38],[19,44],[29,25]].map(([x,y]) =>
          <circle key={x} cx={x} cy={y} r="3.6" fill="var(--bg)" />
        )}
      </>}
    </svg>
  );
}
