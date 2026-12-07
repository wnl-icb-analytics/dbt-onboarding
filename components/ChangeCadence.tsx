const MONTHS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

/** illustrative year: indexes into MONTHS where each concept changes */
const ROWS: { label: string; model: string; changes: number[] }[] = [
  { label: "SABA codes", model: "shared code sets", changes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  { label: "Dashboard layout and filters", model: "asthma_dashboard_base", changes: [1, 2, 4, 5, 7, 8, 10, 11] },
  { label: "Prescribing measures", model: "prescribing facts", changes: [3] },
  { label: "Register definition", model: "fct_person_asthma_register", changes: [0] },
  { label: "Ethnicity and practice rules", model: "dim_ models", changes: [] },
];

const TOTAL = ROWS.reduce((n, r) => n + r.changes.length, 0);

export function ChangeCadence() {
  return (
    <figure className="my-7 overflow-hidden rounded-2xl border-2 border-ink bg-paper shadow-[5px_5px_0_0_var(--color-layer-published)]">
      <header className="border-b-2 border-ink bg-paper-warm px-5 py-3">
        <p className="!my-0 font-display text-[10px] font-extrabold uppercase tracking-[0.18em] !text-layer-published">
          One year of change · illustrative
        </p>
        <p className="!mb-0 !mt-1 text-[14px] font-medium !text-ink">
          The parts of an asthma dashboard change at different speeds.
        </p>
      </header>

      <div className="overflow-x-auto px-4 py-4">
        <table className="!my-0 w-full min-w-[560px] border-collapse text-[12px]">
          <thead>
            <tr>
              <th className="!border-0 !bg-transparent !p-1 text-left font-normal text-ink-faint" />
              {MONTHS.map((m) => (
                <th key={m} className="!border-0 !bg-transparent !p-1 text-center font-mono text-[10px] font-normal text-ink-faint">
                  {m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label}>
                <td className="!border-0 !p-1 pr-3 align-middle">
                  <span className="block font-medium text-ink">{r.label}</span>
                  <span className="block font-mono text-[10px] text-ink-faint">{r.model}</span>
                </td>
                {MONTHS.map((m, i) => (
                  <td key={m} className="!border-0 !p-1 text-center align-middle">
                    <span
                      aria-label={r.changes.includes(i) ? `changes in ${m}` : undefined}
                      className={`inline-block h-3 w-3 rounded-full ${
                        r.changes.includes(i) ? "bg-flame" : "border border-line"
                      }`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid border-t-2 border-ink md:grid-cols-2">
        <section className="border-b-2 border-ink p-4 md:border-b-0 md:border-r-2">
          <p className="!my-0 font-display text-[10px] font-extrabold uppercase tracking-[0.14em] !text-flame-deep">
            One query
          </p>
          <p className="!mb-0 !mt-1 text-[13px] leading-snug !text-ink">
            All {TOTAL} changes edit the file that holds the register definition.
            Each one risks changing who&apos;s on the register.
          </p>
        </section>
        <section className="p-4">
          <p className="!my-0 font-display text-[10px] font-extrabold uppercase tracking-[0.14em] !text-layer-staging">
            Separate models
          </p>
          <p className="!mb-0 !mt-1 text-[13px] leading-snug !text-ink">
            The register is edited once, when its rules change. The other{" "}
            {TOTAL - 1} changes never touch it.
          </p>
        </section>
      </div>
    </figure>
  );
}
