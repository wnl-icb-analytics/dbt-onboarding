import { Expandable } from "@/components/Expandable";

type Node = {
  id: string;
  label: string;
  grain: string;
  col: number;
  y: number;
  /** layer colour of the node's border */
  color: string;
  /** not yet a model in dbt-analytics */
  illustrative?: boolean;
  /** a source table outside dbt */
  source?: boolean;
  /** the model a command selects; drawn thicker with a label */
  selected?: string;
};

/** db: the Snowflake database the layer builds into */
type Column = { title: string; sub: string; db: string; color: string };

const W = 230;
const H = 46;
const GAP = 56;
const colX = (i: number) => 16 + i * (W + GAP);

const MODELLING = "var(--layer-modelling)";
const REPORTING = "var(--layer-reporting)";
const PUBLISHED = "var(--layer-published)";
const STAGING = "var(--layer-staging)";

/** dy1/dy2 spread the ends when several edges share a box side */
function edgePath(a: Node, b: Node, dy1 = 0, dy2 = 0): string {
  if (a.col === b.col) {
    // same layer: straight down from one box to the next
    const x = colX(a.col) + W / 2;
    return `M ${x} ${a.y + H} L ${x} ${b.y}`;
  }
  const x1 = colX(a.col) + W;
  const y1 = a.y + H / 2 + dy1;
  const x2 = colX(b.col);
  const y2 = b.y + H / 2 + dy2;
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

/** room above the nodes for the column header */
const TOP = 20;
/** vertical gap between edge ends on one box side */
const SPREAD = 9;

function LayerFlow({
  columns,
  nodes: rawNodes,
  edges,
  label,
  caption,
  arc = false,
}: {
  columns: Column[];
  nodes: Node[];
  /** third value marks a proposed, not yet built, edge */
  edges: [string, string, boolean?][];
  label: string;
  caption: string;
  /** draw the source-conformed to business-conformed arrow under the nodes */
  arc?: boolean;
}) {
  const nodes = rawNodes.map((n) => ({ ...n, y: n.y + TOP }));
  const arcY = Math.max(...nodes.map((n) => n.y)) + H + 34;
  const height = arc ? arcY + 28 : arcY - 6;
  const width = colX(columns.length - 1) + W + 16;
  return (
    <figure className="my-8 overflow-hidden rounded-2xl border border-line bg-paper-warm/50">
      <Expandable label={label}>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label={label}>
          {columns.map((c, i) => (
            <g key={c.title}>
              {/* one band per Snowflake database */}
              <rect
                x={colX(i) - 10}
                y={6}
                width={W + 20}
                height={(arc ? arcY - 16 : height) - 12}
                rx={12}
                fill={c.color}
                fillOpacity={0.05}
                stroke={c.color}
                strokeOpacity={0.35}
                strokeDasharray="2 3"
              />
              <text x={colX(i)} y={28} fontSize="12" fontWeight="800" fill={c.color} style={{ textTransform: "uppercase", letterSpacing: "0.12em" }}>
                {c.title}
              </text>
              <text x={colX(i)} y={47} fontSize="11" fontWeight="700" fill="var(--ink-soft)" fontFamily="var(--font-mono-jb), monospace">
                ❄ {c.db}
              </text>
              <text x={colX(i)} y={64} fontSize="11" fill="var(--ink-faint)" fontFamily="var(--font-mono-jb), monospace">
                {c.sub}
              </text>
            </g>
          ))}
          {edges.map(([f, t, proposed]) => {
            const a = nodes.find((n) => n.id === f)!;
            const b = nodes.find((n) => n.id === t)!;
            // order the ends on each side by the other box's height, so lines don't cross
            const side = (list: [string, string, boolean?][], self: string, key: 0 | 1, other: 0 | 1, ownCol: number) => {
              const peers = list
                .filter((e) => e[key] === self && nodes.find((n) => n.id === e[other])!.col !== ownCol)
                .map((e) => nodes.find((n) => n.id === e[other])!)
                .sort((x, y) => x.y - y.y);
              const i = peers.findIndex((n) => n.id === (key === 0 ? t : f));
              return (i - (peers.length - 1) / 2) * SPREAD;
            };
            const dy1 = a.col === b.col ? 0 : side(edges, f, 0, 1, a.col);
            const dy2 = a.col === b.col ? 0 : side(edges, t, 1, 0, b.col);
            return (
              <path
                key={`${f}-${t}`}
                d={edgePath(a, b, dy1, dy2)}
                fill="none"
                stroke="var(--ink-faint)"
                strokeWidth="1.5"
                strokeDasharray={proposed ? "5 3" : undefined}
              />
            );
          })}
          {nodes.map((n) => (
            <g key={n.id}>
              <rect
                x={colX(n.col)}
                y={n.y}
                width={W}
                height={H}
                rx={n.source ? 23 : 9}
                fill="var(--paper)"
                stroke={n.selected ? "var(--flame)" : n.color}
                strokeWidth={n.selected ? 3 : 1.8}
                strokeDasharray={n.illustrative ? "5 3" : undefined}
              />
              {n.selected && (
                <text x={colX(n.col) + W} y={n.y - 6} textAnchor="end" fontSize="10.5" fontWeight="700" fill="var(--flame-deep)" fontFamily="var(--font-mono-jb), monospace">
                  {n.selected}
                </text>
              )}
              <text x={colX(n.col) + 12} y={n.y + 19} fontSize={n.label.length > 32 ? "10" : "11"} fontFamily="var(--font-mono-jb), monospace" fill="var(--ink)">
                {n.label}
              </text>
              <text x={colX(n.col) + 12} y={n.y + 35} fontSize="10.5" fill="var(--ink-soft)">
                {n.grain}
              </text>
            </g>
          ))}
          {arc && (
            <g>
              <defs>
                <marker id="arc-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ink-soft)" />
                </marker>
              </defs>
              <line x1={16} y1={arcY} x2={width - 20} y2={arcY} stroke="var(--ink-soft)" strokeWidth="1.5" markerEnd="url(#arc-head)" />
              <text x={16} y={arcY + 18} fontSize="11" fontWeight="700" fill="var(--ink-soft)">
                source-conformed: shaped by the systems that supply it
              </text>
              <text x={width - 20} y={arcY + 18} fontSize="11" fontWeight="700" fill="var(--ink-soft)" textAnchor="end">
                business-conformed: shaped by definitions we agree
              </text>
            </g>
          )}
        </svg>
      </Expandable>
      <figcaption className="border-t border-line px-4 py-2 text-center font-mono text-[11px] text-ink-faint">
        {caption} · each band is a Snowflake database · click to expand
      </figcaption>
    </figure>
  );
}

const STAGE_COL: Column = { title: "Clean the source", db: "STAGING", sub: "stg_ · same for every use", color: STAGING };
const MODEL_COL: Column = { title: "Prepare evidence", db: "MODELLING", sub: "int_ · feeds other models", color: MODELLING };

/** simplified slice of dbt-analytics; asthma_dashboard_base is illustrative */
export function AsthmaLayers() {
  return (
    <LayerFlow
      label="Asthma models in four layers: staged OLIDS tables and code sets feed intermediate evidence models, which feed the asthma register; the register, NICE indicators and demographics feed a published dashboard model"
      caption="simplified · dashed = illustrative, not yet a model"
      columns={[
        STAGE_COL,
        MODEL_COL,
        { title: "Define the concept", db: "REPORTING", sub: "fct_ / dim_ · analysts query these", color: REPORTING },
        { title: "Assemble a product", db: "PUBLISHED_REPORTING__DIRECT_CARE", sub: "one audience", color: PUBLISHED },
      ]}
      nodes={[
        { id: "obs", label: "stg_olids_observation", grain: "one row per observation", col: 0, y: 70, color: STAGING },
        { id: "codes", label: "stg_reference_combined_codesets", grain: "one row per code per code set", col: 0, y: 150, color: STAGING },
        { id: "ord", label: "stg_olids_medication_order", grain: "one row per order", col: 0, y: 230, color: STAGING },
        { id: "diag", label: "int_asthma_diagnoses_all", grain: "one row per asthma observation", col: 1, y: 70, color: MODELLING },
        { id: "meds", label: "int_asthma_medications_all", grain: "one row per asthma order", col: 1, y: 230, color: MODELLING },
        { id: "reg", label: "fct_person_asthma_register", grain: "one row per person on the register", col: 2, y: 70, color: REPORTING },
        { id: "nice", label: "fct_person_asthma_nice_indicators", grain: "one row per person per indicator", col: 2, y: 150, color: REPORTING },
        { id: "demo", label: "dim_person_demographics", grain: "one row per person", col: 2, y: 230, color: REPORTING },
        { id: "dash", label: "asthma_dashboard_base", grain: "the shape the dashboard needs", col: 3, y: 150, color: PUBLISHED, illustrative: true },
      ]}
      edges={[
        ["obs", "diag"],
        ["codes", "diag"],
        ["codes", "meds"],
        ["ord", "meds"],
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
      label="SUS admitted care in four layers: staged spells and episodes become one encounter model, which feeds a spell-grain reporting table and, through a person-level activity summary, the complex adults cohort; POD groups join with the other labels; the spell mart feeds a monthly activity report, and a complex adults dashboard combines the cohort, its spells and demographics"
      caption="simplified · dashed = illustrative, not yet built"
      columns={[
        STAGE_COL,
        MODEL_COL,
        { title: "Define the concept", db: "REPORTING", sub: "obt_ / fct_ · analysts query these", color: REPORTING },
        { title: "Assemble a product", db: "PUBLISHED_REPORTING__*", sub: "one audience", color: PUBLISHED },
      ]}
      nodes={[
        { id: "spell", label: "stg_sus_apc_spell", grain: "one row per spell, latest version", col: 0, y: 70, color: STAGING },
        { id: "epi", label: "stg_sus_apc_spell_episodes", grain: "one row per episode", col: 0, y: 150, color: STAGING },
        { id: "pod", label: "stg_reference_pod_group_mapping", grain: "one row per POD code", col: 0, y: 230, color: STAGING },
        { id: "int", label: "int_sus_apc_encounter", grain: "one row per spell, with labels", col: 1, y: 70, color: MODELLING },
        { id: "seg", label: "int_segmentation_acute_activity", grain: "one row per person, last 12 months", col: 1, y: 230, color: MODELLING },
        { id: "obt", label: "obt_encounter_apc", grain: "one row per spell · wide mart", col: 2, y: 70, color: REPORTING },
        { id: "demo", label: "dim_person_demographics", grain: "one row per person", col: 2, y: 150, color: REPORTING },
        { id: "cx", label: "fct_person_complex_adults", grain: "one row per cohort member", col: 2, y: 230, color: REPORTING },
        { id: "rpt", label: "apc_activity_by_month", grain: "month × provider × POD group × specialty", col: 3, y: 70, color: PUBLISHED, illustrative: true },
        { id: "cxd", label: "complex_adults_dashboard_base", grain: "cohort members, their spells and context", col: 3, y: 230, color: PUBLISHED, illustrative: true },
      ]}
      edges={[
        ["spell", "int"],
        ["epi", "int"],
        ["pod", "int", true],
        ["int", "obt"],
        ["int", "seg"],
        ["seg", "cx"],
        ["obt", "rpt"],
        ["obt", "cxd"],
        ["demo", "cxd"],
        ["cx", "cxd"],
      ]}
    />
  );
}

/** the data-layers lesson's waiting-list feed; the dashboard model is illustrative */
export function WaitingListLayers() {
  return (
    <LayerFlow
      arc
      label="The waiting-list feed across five Snowflake databases: the source table in the data lake, raw and staging models in STAGING, the current-snapshot model in MODELLING, person and provider counts in REPORTING, and a dashboard model in published"
      caption="simplified · dashed = illustrative, not yet built"
      columns={[
        { title: "Source", db: "DATA_LAKE", sub: "as delivered · outside dbt", color: "var(--layer-raw)" },
        { title: "Raw, then staging", db: "STAGING", sub: "raw_ in DBT_RAW · stg_ per source", color: STAGING },
        { title: "Modelling", db: "MODELLING", sub: "int_ · shared domain meaning", color: MODELLING },
        { title: "Reporting", db: "REPORTING", sub: "fct_ · analysts query these", color: REPORTING },
        { title: "Published", db: "PUBLISHED_REPORTING__*", sub: "one named product", color: PUBLISHED },
      ]}
      nodes={[
        { id: "src", label: "WL_OpenPathways_Data", grain: "the feed, as submitted", col: 0, y: 70, color: "var(--layer-raw)", source: true },
        { id: "raw", label: "raw_wl_wl_openpathways_data", grain: "every row, readable names", col: 1, y: 70, color: "var(--layer-raw)" },
        { id: "stg", label: "stg_wl_openpathways_data", grain: "typed, latest resubmission", col: 1, y: 150, color: STAGING },
        { id: "int", label: "int_wl_current", grain: "open pathways, latest snapshot", col: 2, y: 150, color: MODELLING },
        { id: "per", label: "fct_person_wl_current_count_total", grain: "one row per person", col: 3, y: 70, color: REPORTING },
        { id: "prov", label: "fct_provider_wl_current_count_total", grain: "one row per provider", col: 3, y: 150, color: REPORTING },
        { id: "dash", label: "wl_waiting_times_dashboard", grain: "the shape the dashboard needs", col: 4, y: 150, color: PUBLISHED, illustrative: true },
      ]}
      edges={[
        ["src", "raw"],
        ["raw", "stg"],
        ["stg", "int"],
        ["int", "per"],
        ["int", "prov"],
        ["prov", "dash"],
      ]}
    />
  );
}

/** the why-dbt example model and what reads it; slice of dbt-analytics */
export function CsdsBridgingDag() {
  return (
    <LayerFlow
      label="Lineage of stg_csds_bridging: it reads raw_csds_bridging, which reads the CSDS Bridging source table, and four models read it, one in modelling and three in reporting"
      caption="simplified · four of the models that ref() stg_csds_bridging"
      columns={[
        { title: "Source", db: "DATA_LAKE", sub: "outside dbt", color: "var(--layer-raw)" },
        { title: "Raw, then staging", db: "STAGING", sub: "raw_ → stg_", color: STAGING },
        { title: "Modelling", db: "MODELLING", sub: "int_", color: MODELLING },
        { title: "Reporting", db: "REPORTING", sub: "fct_ / dim_", color: REPORTING },
      ]}
      nodes={[
        { id: "src", label: "CSDS.Bridging", grain: "as delivered", col: 0, y: 70, color: "var(--layer-raw)", source: true },
        { id: "raw", label: "raw_csds_bridging", grain: "every row, readable names", col: 1, y: 70, color: "var(--layer-raw)" },
        { id: "stg", label: "stg_csds_bridging", grain: "one row per CSDS person", col: 1, y: 150, color: STAGING, selected: "dbt run -s stg_csds_bridging" },
        { id: "cur", label: "int_csds_contact_currency", grain: "one row per care contact", col: 2, y: 310, color: MODELLING },
        { id: "con", label: "fct_csds_care_contact", grain: "one row per referral contact", col: 3, y: 70, color: REPORTING },
        { id: "per", label: "fct_csds_person_summary", grain: "one row per CSDS person", col: 3, y: 150, color: REPORTING },
        { id: "onw", label: "fct_csds_onward_referral", grain: "one row per onward referral", col: 3, y: 230, color: REPORTING },
      ]}
      edges={[
        ["src", "raw"],
        ["raw", "stg"],
        ["stg", "cur"],
        ["stg", "con"],
        ["stg", "per"],
        ["stg", "onw"],
      ]}
    />
  );
}
