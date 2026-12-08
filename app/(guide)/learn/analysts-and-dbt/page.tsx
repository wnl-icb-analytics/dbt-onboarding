import type { Metadata } from "next";
import Link from "next/link";
import { LessonShell } from "@/components/LessonShell";
import { Callout } from "@/components/Callout";
import { LessonQuote } from "@/components/LessonQuote";
import { Quiz } from "@/components/Quiz";

export const metadata: Metadata = { title: "Analysts and dbt" };

const REPO = "https://github.com/wnl-icb-analytics/dbt-analytics/blob/main";

export default function Page() {
  return (
    <LessonShell
      section="learn"
      slug="analysts-and-dbt"
      kicker="Learn 02"
      title="Analysts and dbt"
      lede="Analysts build the models that hold the organisation's shared definitions. Those models belong to the organisation, not to whoever wrote them, so the project has conventions for how changes go in."
      minutes={8}
    >
      <h2>Analysts write the organisation&apos;s definitions</h2>
      <p>
        A dbt model writes analytical decisions down in code. Which diagnoses
        define a register? What counts as a current registration? Which date
        decides recency? Who is in the population? Answering those takes
        knowledge of the data and the domain, which is what analysts bring.
      </p>
      <p>
        Analysts already make these decisions, in worksheets, stored
        procedures and dashboards. There, each answer lives with one person or
        one report, and the next analyst makes it again, often slightly
        differently. In dbt, the answer gets a shared home. Others can find it,
        review it, test it and build on it.
      </p>
      <LessonQuote
        attribution="dbt Labs"
        work="The dbt Viewpoint"
        href="https://docs.getdbt.com/community/resources/viewpoint"
      >
        Too often, analysts operate in isolation, and this creates suboptimal
        outcomes.
      </LessonQuote>

      <h2>Shared models belong to the organisation</h2>
      <p>
        Nobody owns a model because they wrote it. The project records an
        owner for each model, and the{" "}
        <a href={`${REPO}/PROJECT_CONVENTIONS.md`}>project conventions</a> are
        explicit about who that is: the business stakeholder accountable for
        the model&apos;s meaning and use, &quot;not a repository maintainer or
        code author merely because they made the change.&quot;
      </p>
      <p>
        So anyone can improve a model, and the owner agrees what it means. If
        you spot a bug in the asthma register, you can fix it, even though
        someone else built it. If the fix changes who&apos;s on the register,
        the register&apos;s owner needs to agree. That keeps definitions
        improving without any one person becoming a bottleneck, or a single
        point of failure.
      </p>

      <h2>A shared project has etiquette</h2>
      <p>
        Many people change the same project, so it runs on conventions. They
        aren&apos;t there to slow you down. They let a reviewer, or the next
        analyst, understand your change without asking you.
      </p>
      <ul>
        <li>
          <strong>Look before you build.</strong> Search for a model that
          already answers the question, and reuse or extend it. If you need an
          overlapping model, explain why the existing one doesn&apos;t fit.
        </li>
        <li>
          <strong>Follow the conventions.</strong> Layers, names, YAML, owners
          and tests all have agreed patterns. Keep the{" "}
          <a href={`${REPO}/PROJECT_CONVENTIONS.md`}>project conventions</a>{" "}
          beside you while you work.
        </li>
        <li>
          <strong>Keep shared definitions shared.</strong> A rule one
          programme agreed goes in that programme&apos;s models. Don&apos;t
          change a shared model as though one programme&apos;s interpretation
          applied to everyone.
        </li>
        <li>
          <strong>Keep the change scoped.</strong> Review covers what you
          changed. You aren&apos;t expected to redesign code you inherited.
          Reviewers record wider problems as{" "}
          <code>follow-up (non-blocking):</code> instead.
        </li>
        <li>
          <strong>Everything goes through a pull request.</strong>{" "}
          <code>main</code> is protected and commits are signed. Automated
          checks and a reviewer read every change against the conventions
          before it merges.
        </li>
        <li>
          <strong>Never put patient data in the repository.</strong> It&apos;s
          public. Describe your checks with counts and rates, not rows.
        </li>
      </ul>
      <p>
        You don&apos;t need to know the whole project to start. A first
        contribution might be a clearer description, a missing test or a small
        fix. Each change gets a review sized to its risk, and you take on more
        as you learn.
      </p>

      <h2>Some decisions belong to someone else</h2>
      <p>
        Writing the code doesn&apos;t give you the authority to make every
        decision in it. When a change touches one of these, bring the right
        person into the pull request early.
      </p>
      <table>
        <thead>
          <tr>
            <th>If the change affects</th>
            <th>Who needs to agree</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>A clinical or business definition</td>
            <td>The model&apos;s owner or the domain lead</td>
          </tr>
          <tr>
            <td>A rule one programme agreed</td>
            <td>That programme</td>
          </tr>
          <tr>
            <td>Legal basis, opt-outs or disclosure</td>
            <td>Information governance</td>
          </tr>
          <tr>
            <td>
              Ingestion, permissions, deployment, credentials, or shared cost
              and security controls
            </td>
            <td>Data engineering</td>
          </tr>
        </tbody>
      </table>
      <Callout kind="info" title="The line follows risk and authority">
        <p>
          &quot;It creates a table or a pipeline&quot; isn&apos;t a reason to
          take work away from analysts. &quot;It changes shared
          infrastructure, production access, an organisation-wide definition
          or hundreds of downstream models&quot; is a reason to widen the
          conversation.
        </p>
      </Callout>

      <p>
        A pull request is where the analyst, the owner and the engineer meet
        over one change, so <Link href="/learn/git-and-prs">Git &amp; pull
        requests</Link> comes next.
      </p>

      <Quiz
        title="Shared models, shared decisions"
        questions={[
          {
            prompt:
              "An analyst finds that an agreed clinical register definition is missing from the project. What should they do?",
            options: [
              "Keep the logic in the dashboard because dbt is engineering work",
              "Ask an engineer to choose the definition and implement it alone",
              "Work with the definition's domain owner, implement it in dbt and request the reviewers its risk requires",
              "Wait until a data scientist needs the same register",
            ],
            answer: 2,
            explain:
              "The domain owner supplies the authority. The analyst supplies the domain understanding and the implementation. Review brings in engineering or governance where the change needs it.",
          },
          {
            prompt:
              "You built a register model last year. A colleague opens a pull request that changes who it includes. Who agrees the change?",
            options: [
              "You, because you wrote the model",
              "The model's recorded owner, the stakeholder accountable for its meaning",
              "Whoever reviews the pull request first",
              "Nobody, because the model is already in production",
            ],
            answer: 1,
            explain:
              "Writing a model doesn't make you its owner. The owner is the business stakeholder accountable for its meaning and use. You can still review the change and share what you know.",
          },
        ]}
      />
    </LessonShell>
  );
}
