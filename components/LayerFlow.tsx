type Node = {
  id: string;
  label: string;
  grain: string;
  col: 0 | 1 | 2;
  y: number;
  /** layer colour of the node's border */
  color: string;
  /** not yet a model in dbt-analytics */
  illustrative?: boolean;
};

type Column = { title: string; sub: string; color: string };

const W = 250;
const H = 46;
const COL_X = [16, 325, 634];

const MODELLING = "var(--layer-modelling)";
const REPORTING = "var(--layer-reporting)";
const PUBLISHED = "var(--layer-published)";
const STAGING = "var(--layer-staging)";

function edgePath(a: Node, b: Node): string {
  const x1 = COL_X[a.col] + W;
  const y1 = a.y + H / 2;
  const x2 = COL_X[b.col];
  const y2 = b.y + H / 2;
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

function LayerFlow({
  columns,
  nodes,
  edges,
  label,
  caption,
}: {
  columns: Column[];
  nodes: Node[];
  edges: [string, string][];
  label: string;
  caption: string;
}) {
  const height = Math.max(...nodes.map((n) => n.y)) + H + 24;
  return (
    <figure className="my-8 overflow-hidden rounded-2xl border border-line bg-paper-warm/50">
      <svg viewBox={`0 0 900 ${height}`} className="w-full" role="img" aria-label={label}>
        {columns.map((c, i) => (
          <g key={c.title}>
            <text x={COL_X[i]} y={26} fontSize="12" fontWeight="800" fill={c.color} style={{ textTransform: "uppercase", letterSpacing: "0.12em" }}>
              {c.title}
            </text>
            <text x={COL_X[i]} y={44} fontSize="11" fill="var(--ink-faint)" fontFamily="var(--font-mono-jb), monospace">
              {c.sub}
            </text>
          </g>
        ))}
        {edges.map(([f, t]) => {
          const a = nodes.find((n) => n.id === f)!;
          const b = nodes.find((n) => n.id === t)!;
          return <path key={`${f}-${t}`} d={edgePath(a, b)} fill="none" stroke="var(--ink-faint)" strokeWidth="1.5" />;
        })}
        {nodes.map((n) => (
          <g key={n.id}>
            <rect
              x={COL_X[n.col]}
              y={n.y}
              width={W}
              height={H}
              rx={9}
              fill="var(--paper)"
              stroke={n.color}
              strokeWidth={1.8}
              strokeDasharray={n.illustrative ? "5 3" : undefined}
            />
            <text x={COL_X[n.col] + 12} y={n.y + 19} fontSize="11.5" fontFamily="var(--font-mono-jb), monospace" fill="var(--ink)">
              {n.label}
            </text>
            <text x={COL_X[n.col] + 12} y={n.y + 35} fontSize="10.5" fill="var(--ink-soft)">
              {n.grain}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="border-t border-line px-4 py-2 text-center font-mono text-[11px] text-ink-faint">
        {caption}
      </figcaption>
    </figure>
  );
}

/** simplified slice of dbt-analytics; asthma_dashboard_base is illustrative */
export function AsthmaLayers() {
  return (
    <LayerFlow
      label="Asthma models in three layers: intermediate evidence models feed the asthma register, and the register, NICE indicators and demographics feed a published dashboard model"
      caption="simplified · dashed = illustrative, not yet a model"
      columns={[
        { title: "Prepare evidence", sub: "int_ · feeds other models", color: MODELLING },
        { title: "Define the concept", sub: "fct_ / dim_ · analysts query these", color: REPORTING },
        { title: "Assemble a product", sub: "published · one audience", color: PUBLISHED },
      ]}
      nodes={[
        { id: "diag", label: "int_asthma_diagnoses_all", grain: "one row per observation", col: 0, y: 70, color: MODELLING },
        { id: "meds", label: "int_asthma_medications_all", grain: "one row per order", col: 0, y: 150, color: MODELLING },
        { id: "reg", label: "fct_person_asthma_register", grain: "one row per person on the register", col: 1, y: 110, color: REPORTING },
        { id: "nice", label: "fct_person_asthma_nice_indicators", grain: "one row per person per indicator", col: 1, y: 190, color: REPORTING },
        { id: "demo", label: "dim_person_demographics", grain: "one row per person", col: 1, y: 270, color: REPORTING },
        { id: "dash", label: "asthma_dashboard_base", grain: "the shape the dashboard needs", col: 2, y: 190, color: PUBLISHED, illustrative: true },
      ]}
      edges={[
        ["diag", "reg"],
        ["meds", "reg"],
        ["reg", "dash"],
        ["nice", "dash"],
        ["demo", "dash"],
      ]}
    />
  );
}

/** simplified slice of dbt-analytics; the monthly report is illustrative */
export function SusLayers() {
  return (
    <LayerFlow
      label="SUS admitted care in three layers: staged spells become one encounter model, which feeds a spell-grain reporting table and a person-grain summary; the spell table and the POD group mapping feed a monthly activity report"
      caption="simplified · dashed = illustrative, not yet a model"
      columns={[
        { title: "Prepare evidence", sub: "stg_ / int_ · feeds other models", color: MODELLING },
        { title: "Define the concept", sub: "obt_ / fct_ · analysts query these", color: REPORTING },
        { title: "Assemble a product", sub: "published · one audience", color: PUBLISHED },
      ]}
      nodes={[
        { id: "stg", label: "stg_sus_apc_spell", grain: "one row per spell, latest version", col: 0, y: 70, color: STAGING },
        { id: "int", label: "int_sus_apc_encounter", grain: "one row per spell, with labels and POD", col: 0, y: 150, color: MODELLING },
        { id: "pod", label: "stg_reference_pod_group_mapping", grain: "one row per POD code", col: 0, y: 230, color: STAGING },
        { id: "obt", label: "obt_encounter_apc", grain: "one row per hospital spell", col: 1, y: 110, color: REPORTING },
        { id: "fct", label: "fct_person_sus_apc_recent", grain: "one row per person", col: 1, y: 190, color: REPORTING },
        { id: "rpt", label: "apc_activity_by_month", grain: "month × provider × POD group × specialty", col: 2, y: 150, color: PUBLISHED, illustrative: true },
      ]}
      edges={[
        ["stg", "int"],
        ["int", "obt"],
        ["int", "fct"],
        ["obt", "rpt"],
        ["pod", "rpt"],
      ]}
    />
  );
}
