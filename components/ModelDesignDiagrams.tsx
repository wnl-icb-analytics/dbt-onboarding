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
    { label: "Everyone in the data", rule: "" },
    { label: "Ever coded with asthma", rule: "any AST_COD" },
    { label: "Unresolved diagnosis", rule: "no ASTRES_COD on or after the latest diagnosis" },
    { label: "The treated register", rule: "aged 5 or over · treated in the last 12 months" },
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
        <p className="!my-0 text-[13px] font-semibold !text-ink">{r.label}</p>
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
      title="Every box has one row per person. Only the population rule tells them apart."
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
