type Node = {
  id: string;
  label: string;
  grain: string;
  x: number;
  y: number;
  color: string;
  /** not yet a model in dbt-analytics */
  illustrative?: boolean;
};

const W = 250;
const H = 46;

/** simplified slice of dbt-analytics; asthma_dashboard_base is illustrative */
const NODES: Node[] = [
  { id: "diag", label: "int_asthma_diagnoses_all", grain: "one row per observation", x: 16, y: 70, color: "var(--layer-modelling)" },
  { id: "meds", label: "int_asthma_medications_all", grain: "one row per order", x: 16, y: 150, color: "var(--layer-modelling)" },
  { id: "reg", label: "fct_person_asthma_register", grain: "one row per person on the register", x: 325, y: 110, color: "var(--layer-reporting)" },
  { id: "nice", label: "fct_person_asthma_nice_indicators", grain: "one row per person per indicator", x: 325, y: 190, color: "var(--layer-reporting)" },
  { id: "demo", label: "dim_person_demographics", grain: "one row per person", x: 325, y: 270, color: "var(--layer-reporting)" },
  { id: "dash", label: "asthma_dashboard_base", grain: "the shape the dashboard needs", x: 634, y: 190, color: "var(--layer-published)", illustrative: true },
];

const EDGES: [string, string][] = [
  ["diag", "reg"],
  ["meds", "reg"],
  ["reg", "dash"],
  ["nice", "dash"],
  ["demo", "dash"],
];

const COLUMNS = [
  { x: 16, title: "Prepare evidence", sub: "int_ · feeds other models", color: "var(--layer-modelling)" },
  { x: 325, title: "Define the concept", sub: "fct_ / dim_ · analysts query these", color: "var(--layer-reporting)" },
  { x: 634, title: "Assemble a product", sub: "published · one audience", color: "var(--layer-published)" },
];

function edgePath(a: Node, b: Node): string {
  const x1 = a.x + W;
  const y1 = a.y + H / 2;
  const x2 = b.x;
  const y2 = b.y + H / 2;
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

export function AsthmaLayers() {
  return (
    <figure className="my-8 overflow-hidden rounded-2xl border border-line bg-paper-warm/50">
      <svg
        viewBox="0 0 900 336"
        className="w-full"
        role="img"
        aria-label="Asthma models in three layers: intermediate evidence models feed the asthma register, and the register, NICE indicators and demographics feed a published dashboard model"
      >
        {COLUMNS.map((c) => (
          <g key={c.title}>
            <text x={c.x} y={26} fontSize="12" fontWeight="800" fill={c.color} style={{ textTransform: "uppercase", letterSpacing: "0.12em" }}>
              {c.title}
            </text>
            <text x={c.x} y={44} fontSize="11" fill="var(--ink-faint)" fontFamily="var(--font-mono-jb), monospace">
              {c.sub}
            </text>
          </g>
        ))}
        {EDGES.map(([f, t]) => {
          const a = NODES.find((n) => n.id === f)!;
          const b = NODES.find((n) => n.id === t)!;
          return <path key={`${f}-${t}`} d={edgePath(a, b)} fill="none" stroke="var(--ink-faint)" strokeWidth="1.5" />;
        })}
        {NODES.map((n) => (
          <g key={n.id}>
            <rect
              x={n.x}
              y={n.y}
              width={W}
              height={H}
              rx={9}
              fill="var(--paper)"
              stroke={n.color}
              strokeWidth={1.8}
              strokeDasharray={n.illustrative ? "5 3" : undefined}
            />
            <text x={n.x + 12} y={n.y + 19} fontSize="11.5" fontFamily="var(--font-mono-jb), monospace" fill="var(--ink)">
              {n.label}
            </text>
            <text x={n.x + 12} y={n.y + 35} fontSize="10.5" fill="var(--ink-soft)">
              {n.grain}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="border-t border-line px-4 py-2 text-center font-mono text-[11px] text-ink-faint">
        simplified · dashed = illustrative, not yet a model · each layer reads from the one before
      </figcaption>
    </figure>
  );
}
