import type { ReactNode } from "react";

function Frame({
  kicker,
  title,
  accent,
  caption,
  children,
}: {
  kicker: string;
  title: string;
  /** CSS colour for the kicker and offset shadow */
  accent: string;
  caption?: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure
      className="my-7 overflow-hidden rounded-2xl border-2 border-ink bg-paper"
      style={{ boxShadow: `5px 5px 0 0 ${accent}` }}
    >
      <header className="border-b-2 border-ink bg-paper-warm px-5 py-3">
        <p
          className="!my-0 font-display text-[10px] font-extrabold uppercase tracking-[0.18em]"
          style={{ color: accent }}
        >
          {kicker}
        </p>
        <p className="!mb-0 !mt-1 text-[14px] font-medium !text-ink">{title}</p>
      </header>
      <div className="p-4">{children}</div>
      {caption && (
        <figcaption className="border-t-2 border-ink bg-paper px-5 py-3 text-sm text-ink-soft">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** nested asthma populations that all pass a person-key uniqueness test */
export function PopulationNesting() {
  const rings = [
    { label: "Everyone in the data", rule: "", usedBy: "" },
    { label: "Ever coded with asthma", rule: "any AST_COD", usedBy: "" },
    {
      label: "Unresolved diagnosis",
      rule: "no ASTRES_COD on or after the latest diagnosis",
      usedBy: "NICE IND189, IND272, IND273, IND316 · aged 5 or over",
    },
    {
      label: "The treated register",
      rule: "aged 5 or over · treated in the last 12 months",
      usedBy: "fct_person_asthma_register · NICE IND186",
    },
  ];

  const render = (i: number): ReactNode => {
    const r = rings[i];
    const last = i === rings.length - 1;
    return (
      <div
        className={`rounded-xl border-2 px-3 pb-3 pt-2 ${
          last ? "border-flame bg-flame-soft" : "border-line bg-paper"
        }`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="!my-0 text-[13px] font-semibold !text-ink">{r.label}</p>
          {r.usedBy && (
            <span className="rounded-full border border-layer-reporting/40 bg-paper px-2 py-0.5 font-mono text-[10px] text-ink-soft">
              used by {r.usedBy}
            </span>
          )}
        </div>
        {r.rule && (
          <p className="!mb-0 !mt-0.5 font-mono text-[10.5px] !text-ink-faint">{r.rule}</p>
        )}
        <p className="!mb-0 !mt-1 font-mono text-[10px] !text-layer-modelling">
          one row per person ✓
        </p>
        {!last && <div className="mt-2">{render(i + 1)}</div>}
      </div>
    );
  };

  return (
    <Frame
      kicker="Same grain · different populations"
      title="Every box has one row per person. Only the population rule tells them apart, and more than one is a population people use."
      accent="var(--color-layer-modelling)"
    >
      {render(0)}
    </Frame>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** one person, one year: what each time basis reports */
export function TimeBasisTimeline() {
  const answers = [
    {
      basis: "Current",
      when: "built in December",
      says: "Practice B · on the register",
      tone: "border-line",
    },
    {
      basis: "Historical",
      when: "every interval",
      says: "Practice A Jan–Sep · Practice B from Oct",
      tone: "border-line",
    },
    {
      basis: "Point in time",
      when: "as of 31 March",
      says: "Practice A · not on the register",
      tone: "border-layer-staging",
    },
    {
      basis: "Today's register + snapshot_date",
      when: "labelled 31 March",
      says: "Practice B · on the register ✗",
      tone: "border-flame",
    },
  ];

  return (
    <Frame
      kicker="One person · one year"
      title="Registered at Practice A, moved to Practice B in October, diagnosed with asthma in June."
      accent="var(--color-layer-staging)"
    >
      <div className="overflow-x-auto">
        <div className="min-w-[520px]">
          <div className="grid grid-cols-12 gap-px text-center font-mono text-[10px] text-ink-faint">
            {MONTHS.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-12 gap-px">
            <div className="col-span-9 rounded-l-md bg-layer-modelling/20 py-1 text-center text-[11px] font-medium text-ink">
              Practice A
            </div>
            <div className="col-span-3 rounded-r-md bg-layer-published/20 py-1 text-center text-[11px] font-medium text-ink">
              Practice B
            </div>
          </div>
          <div className="relative mt-1 h-6">
            <span
              className="absolute top-0 -translate-x-1/2 rounded-full bg-flame px-2 py-0.5 text-[10px] font-semibold text-white"
              style={{ left: `${(5.5 / 12) * 100}%` }}
            >
              asthma diagnosed
            </span>
            <span
              className="absolute top-0 h-6 border-l-2 border-dashed border-layer-staging"
              style={{ left: `${(3 / 12) * 100}%` }}
              aria-label="31 March reference date"
            />
          </div>
        </div>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {answers.map((a) => (
          <div key={a.basis} className={`rounded-xl border-2 bg-paper px-3 py-2 ${a.tone}`}>
            <p className="!my-0 text-[12px] font-semibold !text-ink">
              {a.basis} <span className="font-normal !text-ink-faint">· {a.when}</span>
            </p>
            <p className="!mb-0 !mt-0.5 font-mono text-[11px] !text-ink-soft">{a.says}</p>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/** organisation → programme → product, each building on the wider scope */
export function ScopeLevels() {
  const levels = [
    {
      scope: "Product",
      who: "agreed for one audience",
      example: "secondary-use asthma view · applies opt-out filtering",
      width: "md:mx-16",
      color: "border-layer-published",
    },
    {
      scope: "Programme",
      who: "agreed by the respiratory programme",
      example: "priority groups, labels and thresholds",
      width: "md:mx-8",
      color: "border-layer-semantic",
    },
    {
      scope: "Organisation",
      who: "agreed for all work",
      example: "fct_person_asthma_register · dim_person_demographics",
      width: "",
      color: "border-layer-reporting",
    },
  ];

  return (
    <Frame
      kicker="Who agreed it decides where it lives"
      title="Narrower rules build on wider ones. They don't change them."
      accent="var(--color-layer-published)"
    >
      <div className="flex flex-col gap-1">
        {levels.map((l, i) => (
          <div key={l.scope}>
            <div className={`rounded-xl border-2 bg-paper px-4 py-2 ${l.color} ${l.width}`}>
              <p className="!my-0 text-[13px] font-semibold !text-ink">
                {l.scope} <span className="font-normal !text-ink-faint">· {l.who}</span>
              </p>
              <p className="!mb-0 !mt-0.5 font-mono text-[11px] !text-ink-soft">{l.example}</p>
            </div>
            {i < levels.length - 1 && (
              <p className="!my-0 text-center text-[11px] text-ink-faint">↑ builds on</p>
            )}
          </div>
        ))}
      </div>
    </Frame>
  );
}

/** four clinical states vs a boolean that hides two of them */
export function FourStates() {
  const states = [
    { value: "met", who: "BP recorded at 128/78", bool: "true" },
    { value: "not_met", who: "BP recorded at 156/94", bool: "false" },
    { value: "insufficient_data", who: "no BP reading in 12 months", bool: "false" },
    { value: "not_applicable", who: "excluded from the measure", bool: "false" },
  ];

  return (
    <Frame
      kicker="Unknown is not false"
      title="Four people, four different states. A boolean reports three of them the same way."
      accent="var(--color-flame)"
    >
      <div className="overflow-x-auto">
        <table className="!my-0 w-full min-w-[480px] text-[12px]">
          <thead>
            <tr>
              <th>Person</th>
              <th>Result kept as a state</th>
              <th>Squashed to a boolean</th>
            </tr>
          </thead>
          <tbody>
            {states.map((s) => {
              const hidden = s.value === "insufficient_data" || s.value === "not_applicable";
              return (
                <tr key={s.value}>
                  <td>{s.who}</td>
                  <td>
                    <code>{s.value}</code>
                  </td>
                  <td className={hidden ? "font-semibold text-flame-deep" : ""}>
                    <code>{s.bool}</code>
                    {hidden && " · looks like a failure"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}

type Box = { label: string; x: number; y: number; w: number; strong?: boolean };

function Schema({ boxes, links, color }: { boxes: Box[]; links: [number, number][]; color: string }) {
  const h = 26;
  const mid = (b: Box) => [b.x + b.w / 2, b.y + h / 2];
  return (
    <svg viewBox="0 0 300 210" className="w-full" aria-hidden>
      {links.map(([a, b]) => {
        const [x1, y1] = mid(boxes[a]);
        const [x2, y2] = mid(boxes[b]);
        return <line key={`${a}-${b}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink-faint)" strokeWidth="1.2" />;
      })}
      {boxes.map((b) => (
        <g key={b.label}>
          <rect x={b.x} y={b.y} width={b.w} height={h} rx={6} fill="var(--paper)" stroke={color} strokeWidth={b.strong ? 2.4 : 1.4} />
          <text x={b.x + b.w / 2} y={b.y + 17} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono-jb), monospace" fill="var(--ink)">
            {b.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** the same appointments in an application database and in a star schema */
export function SchemaShapes() {
  const normalised: Box[] = [
    { label: "appointment", x: 105, y: 92, w: 90, strong: true },
    { label: "slot", x: 20, y: 40, w: 60 },
    { label: "session", x: 10, y: 100, w: 70 },
    { label: "clinician", x: 20, y: 160, w: 70 },
    { label: "status", x: 120, y: 20, w: 60 },
    { label: "patient", x: 215, y: 40, w: 70 },
    { label: "address", x: 215, y: 100, w: 70 },
    { label: "practice", x: 215, y: 160, w: 70 },
    { label: "appt_type", x: 110, y: 170, w: 80 },
  ];
  const normalisedLinks: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [5, 6], [5, 7], [0, 8], [2, 7],
  ];
  const star: Box[] = [
    { label: "fct_appointment", x: 85, y: 92, w: 130, strong: true },
    { label: "dim_person", x: 20, y: 25, w: 90 },
    { label: "dim_practice", x: 190, y: 25, w: 95 },
    { label: "dim_date", x: 20, y: 160, w: 90 },
    { label: "dim_clinician", x: 185, y: 160, w: 100 },
  ];
  const starLinks: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4]];

  return (
    <Frame
      kicker="Built for updates · built for questions"
      title="The same appointments, shaped for an application and for analysis."
      accent="var(--color-layer-modelling)"
      caption="Left: each value is stored once, so a question about appointments by practice walks a chain of joins. Right: one fact surrounded by dimensions. Every question picks the fact and slices it."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="!my-0 font-display text-[10px] font-extrabold uppercase tracking-[0.14em] !text-ink-faint">
            Application database
          </p>
          <Schema boxes={normalised} links={normalisedLinks} color="var(--layer-raw)" />
        </div>
        <div>
          <p className="!my-0 font-display text-[10px] font-extrabold uppercase tracking-[0.14em] !text-layer-modelling">
            Dimensional model
          </p>
          <Schema boxes={star} links={starLinks} color="var(--layer-modelling)" />
        </div>
      </div>
    </Frame>
  );
}
