import type { Metadata } from "next";
import Link from "next/link";
import { LessonShell } from "@/components/LessonShell";
import { CodeBlock } from "@/components/CodeBlock";
import { LessonQuote } from "@/components/LessonQuote";
import { Quiz } from "@/components/Quiz";
import { SusSpellDag } from "@/components/LayerFlow";
import Image from "next/image";

export const metadata: Metadata = { title: "Why dbt?" };

export default function Page() {
  return (
    <LessonShell
      section="learn"
      slug="why-dbt"
      kicker="Learn 01"
      title="Why dbt?"
      lede="Without a shared project, every analyst rebuilds the same answers from raw data, in their own copy of the SQL. dbt gives the team one place to define each answer once, test it and build on it. This chapter covers the problem it solves, what a dbt model looks like, and how the team works with it."
      minutes={16}
    >
      <h2>SQL gets harder to look after as more people rely on it</h2>
      <p>
        Every analytics team builds up SQL over time. There&apos;s the view
        someone made a year ago, the script that has to run before another
        script, and the &quot;FINAL_v3&quot; table nobody is sure they can
        drop. Each query might be correct on its own. The trouble sits in the
        links between them, such as which script runs first and which tables
        read which, and those links usually live in someone&apos;s head.
      </p>
      <p>
        As more people rely on the collection, the same problems keep coming
        up.
      </p>
      <ul>
        <li>
          <strong>Order of operations is manual.</strong>{" "}
          The summary table is
          only right if the reference data refreshed first, and that&apos;s
          only right if the feed loaded. Whoever knows the sequence runs it by
          hand. Get one step out of order and the numbers are wrong, with
          nothing to warn you.
        </li>
        <li>
          <strong>Nobody knows what depends on what.</strong>{" "}
          Rename a column
          and you&apos;re guessing what might break.
        </li>
        <li>
          <strong>Nothing is tested.</strong> A duplicate patient row creeps
          in, and the first you hear of it is a dashboard that looks wrong.
        </li>
        <li>
          <strong>Logic is spread across stored procedures.</strong> A
          team&apos;s pipelines end up in dozens of procedures, each doing its
          own cleaning and lookups in temporary tables that vanish when it
          finishes. Nobody can reuse or test a step on its own, and checking
          whether last night&apos;s runs worked means looking in dozens of
          places.
        </li>
        <li>
          <strong>Every analysis starts from the raw data.</strong> Each
          analyst queries <code>DATA_LAKE</code> and makes every decision
          again. Which resubmission is the latest? Which POD group and
          commissioner? Has the market forces factor already been applied to
          the cost? Each of these is a chance to choose differently from
          someone else.
        </li>
        <li>
          <strong>Everyone works alone.</strong> Logic lives in personal
          worksheets and scripts, shared as email attachments or pasted into
          Teams, where everyone adds their own edits. Soon there are five
          versions of the same query, nobody knows which one produced last
          month&apos;s figures, and the work leaves when its author does.
        </li>
      </ul>
      <p>
        Each script was probably a reasonable answer to a real request. The
        cost is in the effort they repeat. Across the team, a lot of energy
        goes into applying the same tweaks and transformations to the same
        datasets: picking the latest SUS records, mapping the same POD groups,
        working round the same quirks. When an analyst works out why a figure
        looked wrong, that fix stays in their copy, and the next person works
        it out again. Nobody can build on what a colleague has already done,
        so every new question starts from the beginning.
      </p>
      <p>
        None of these is really a SQL problem. They&apos;re problems of many people
        working on the same code.
      </p>
      <LessonQuote
        attribution="Tristan Handy, co-creator of dbt and founder of dbt Labs"
        work="Building a Mature Analytics Workflow"
        href="https://www.getdbt.com/blog/building-a-mature-analytics-workflow"
      >
        Analytics doesn&apos;t have to be this way. In fact, the playbook for
        solving these problems already exists — on our software engineering
        teams.
      </LessonQuote>
      <p>
        dbt borrows that playbook through two ideas. The first is a{" "}
        <strong>shared codebase</strong>. The team keeps each model&apos;s SQL,
        documentation and tests in Git so people can review changes and see
        how a definition has evolved. The second is that{" "}
        <strong>each SQL model describes its result as a SELECT statement</strong>
        , with references to the data it needs. dbt follows those references
        to work out the build order and show which outputs depend on each
        model.
      </p>
      <p>
        The second idea is the one you&apos;ll use every day, so it&apos;s
        worth seeing first.
      </p>

      <h2>A SQL model is one SELECT statement in a file</h2>
      <p>
        In dbt, each piece of logic is a model. A SQL model is a{" "}
        <code>.sql</code> file holding one SELECT statement. The SELECT
        describes the rows and columns you want, and dbt builds the table or
        view that holds them. dbt also supports{" "}
        <Link href="/advanced/python-models">Python models</Link>, which have
        their own page. Here&apos;s part of the model that stages SUS admitted patient care
        spells:
      </p>
      <CodeBlock
        lang="sql"
        title="models/staging/commissioning/sus/stg_sus_apc_spell.sql · simplified"
        code={`
select
    primarykey_id,
    {{ consistent_sk_patient_id_format('spell_patient_identity_nhs_number_value_pseudo') }} as sk_patient_id,
    spell_admission_date::date as spell_admission_date,
    spell_discharge_date::date as spell_discharge_date
from {{ ref('raw_sus_apc_spell') }}
qualify row_number() over (
    partition by primarykey_id
    order by system_transaction_cds_activity_date desc nulls last
) = 1
`}
      />
      <p>
        Notice what the file leaves out. There&apos;s no CREATE TABLE, no DROP
        and no database or schema name. <strong>You describe the result, and dbt
        produces the object.</strong>
      </p>
      <p>
        The double braces are <strong>Jinja</strong>, a templating language
        dbt lets you write inside SQL. dbt fills in the Jinja first, so
        Snowflake only ever sees plain SQL. This model has two pieces of
        Jinja.{" "}
        <code>ref(&apos;raw_sus_apc_spell&apos;)</code> points at another
        model. <code>consistent_sk_patient_id_format</code> is a macro, a
        reusable snippet of SQL shared across the project. This one turns the
        pseudonymised NHS number into text, and turns blanks and the
        placeholder value 1 into nulls.
      </p>
      <p>
        The <code>qualify</code> line is plain SQL. It keeps only the latest
        submitted version of each spell, one of the decisions from the list at
        the top of this page, settled once for everyone who uses SUS spells.
      </p>
      <p>
        So how does that SELECT become a table in Snowflake? When you run{" "}
        <code>dbt run -s stg_sus_apc_spell</code>, dbt works in two steps:
      </p>
      <ol>
        <li>
          <strong>Compile.</strong> dbt fills in the Jinja. The{" "}
          <code>ref()</code>{" "}call becomes the real table name for the
          environment you&apos;re in. That&apos;s a <code>DEV__</code>{" "}database
          while you develop, and the production one after your change merges.
          The macro becomes plain SQL. The team uses dbt&apos;s Fusion engine,
          which also checks the rendered SQL before anything runs. It flags
          invalid SQL, a column that doesn&apos;t exist or a{" "}
          <code>ref()</code> to a model that isn&apos;t there, so you find the
          mistake in seconds instead of from a failed build.
        </li>
        <li>
          <strong>Run.</strong>{" "}dbt wraps the SELECT in the commands that
          create the object, and Snowflake runs them. For this model
          that&apos;s roughly:
        </li>
      </ol>
      <CodeBlock
        lang="sql"
        title="what Snowflake receives (dev environment)"
        code={`
create or replace table DEV__STAGING.SUS.STG_SUS_APC_SPELL as (
    select
        primarykey_id,
        nullif(nullif(trim(cast(spell_patient_identity_nhs_number_value_pseudo as varchar)), ''), '1')
            as sk_patient_id,
        spell_admission_date::date as spell_admission_date,
        spell_discharge_date::date as spell_discharge_date
    from DEV__STAGING.DBT_RAW.RAW_SUS_APC_SPELL
    qualify row_number() over (
        partition by primarykey_id
        order by system_transaction_cds_activity_date desc nulls last
    ) = 1
);
`}
      />
      <p>
        Project configuration decides whether the wrapper is{" "}
        <code>create view</code> or <code>create table</code>, and which
        database the object lands in. The SELECT doesn&apos;t. Most staging
        models build as views, but this one is set to build as a table. A view is a saved query that reads its inputs each
        time someone queries it. A table stores the result as it was at build
        time. That choice changes how fresh the data is when you read it. It
        says nothing about whether the data is right. To see the rendered SQL
        for a model without building anything, run <code>dbt compile</code>.
      </p>
      <p>
        The <code>ref()</code> call does more than fill in a table name. Every{" "}
        <code>{"{{ ref('…') }}"}</code> names another model in the project,
        and that model has its own <code>.sql</code> file. You point
        at a file, not a hardcoded table name.{" "}
        <code>ref(&apos;raw_sus_apc_spell&apos;)</code> means &quot;whatever{" "}
        <code>raw_sus_apc_spell.sql</code>{" "}builds, wherever that is&quot;. From
        all those references dbt assembles the project&apos;s dependency graph,
        called the <strong>DAG</strong>, and builds whatever you select in
        dependency order.
      </p>
      <SusSpellDag />
      <p>
        The graph runs both ways. Reading left shows what a model depends on.
        Reading right shows everything a change to it would affect.{" "}
        Admitted patient care reporting and person-level activity both build
        on <code>stg_sus_apc_spell</code>, so a change to it reaches all of
        them.
      </p>
      <p>
        Selecting a model builds only that model. <code>dbt run -s
        stg_sus_apc_spell</code> doesn&apos;t rebuild{" "}
        <code>raw_sus_apc_spell</code>; it expects it to exist already. A{" "}
        <code>+</code> widens the selection along the graph, on the side you
        put it:
      </p>
      <ul>
        <li>
          <code>+stg_sus_apc_spell</code> adds everything upstream, the models
          it depends on.
        </li>
        <li>
          <code>stg_sus_apc_spell+</code> adds everything downstream, the
          models it would affect. After changing a model, this is how you check
          that nothing built on it breaks.
        </li>
      </ul>
      <p>
        This is what replaces the stored procedure and its temporary tables.
        Each step becomes a model of its own, with a name, a description and
        tests, and any later model can <code>ref()</code> it. The shared steps
        are built once and everything else builds on them, instead of every
        output carrying its own copy of the whole pipeline. dbt&apos;s guide
        to{" "}
        <a href="https://docs.getdbt.com/guides/refactoring-legacy-sql">
          refactoring legacy SQL
        </a>{" "}
        walks through turning code like this into modular models.
      </p>
      <p>
        That&apos;s what dbt does with a single model. The next question is
        where it sits in the wider platform.
      </p>

      <h2>dbt transforms data that&apos;s already in Snowflake</h2>
      <p>
        dbt doesn&apos;t move data into Snowflake. By the time a model runs,
        the feeds are already there, and dbt turns them into models for
        analysis and reporting. The team&apos;s pipeline has three stages, and
        dbt is the middle one.
      </p>
      <ol>
        <li>
          <strong>Source data lands in Snowflake.</strong> Most of it arrives
          in the <code>DATA_LAKE</code> database, with more in{" "}
          <code>DATA_LAKE__NCL</code>. That includes SUS, CSDS, OLIDS GP data
          and reference files.
        </li>
        <li>
          <strong>dbt transforms it.</strong>{" "}Models move the data through five
          layers, covered later in the guide, until it&apos;s ready for
          analysis and publishing.
        </li>
        <li>
          <strong>Other tools read what dbt builds.</strong> That means
          dashboards, ad hoc analysis and semantic views for AI tools.
        </li>
      </ol>
      <p>
        GitHub Actions runs dbt on a schedule and deploys reviewed changes.
        The <Link href="/learn/merge-to-production">production chapter</Link>{" "}
        follows a change through that process.
      </p>
      <p>
        That middle stage is the part the team writes, reviews and tests
        together.
      </p>

      <h2>The analytics development lifecycle</h2>
      <p>
        dbt was built to solve the problems at the top of this page by
        applying software engineering practices to analytics. Tristan Handy
        later set out the whole way of working in{" "}
        <a href="https://www.getdbt.com/resources/the-analytics-development-lifecycle">
          The Analytics Development Lifecycle
        </a>
        . It takes the software development lifecycle (SDLC), the process
        software teams use to plan, build, test and release code, and adapts
        it for analytics as the{" "}
        <strong>analytics development lifecycle (ADLC)</strong>.
      </p>
      <LessonQuote
        attribution="Tristan Handy"
        work="The Analytics Development Lifecycle"
        href="https://www.getdbt.com/resources/the-analytics-development-lifecycle"
      >
        The ADLC is heavily informed by a single guiding principle: analytical
        systems are software systems.
      </LessonQuote>
      <p>
        Like software, our models are built from code that depends on other
        code, and people rely on what they produce: here, decisions about
        services and spending. So they need the same discipline. The ADLC covers the whole system, not just
        the SQL: the data coming in, the models, and the dashboards and
        analyses built on them. It also rejects the usual trade-off between
        moving fast and staying governed. A spreadsheet is fast the first
        time. Every refresh after that means repeating the same manual steps,
        and nobody can easily see how a figure was made. The same goes for any
        output built by hand, such as a chart pasted into a slide deck or a
        query re-run and copied out. NHS England&apos;s guidance on{" "}
        <a href="https://nhsdigital.github.io/rap-community-of-practice/introduction_to_RAP/what_is_RAP/">
          Reproducible Analytical Pipelines (RAP)
        </a>{" "}
        puts it plainly: &quot;Anything that you do manually is time
        consuming, costly and prone to human error.&quot; RAP and the ADLC
        reach the same answer: use software engineering practices so analysis
        can be reproduced, reviewed and built on.
      </p>
      <figure className="my-6 max-w-2xl">
        <div className="relative">
          <Image
            src="/adlc-loop.png"
            alt="The analytics development lifecycle as an infinity loop: plan, develop, test, deploy, operate, observe, discover, analyse"
            width={1850}
            height={906}
            className="h-auto w-full"
          />
          {/* Invert only the black DATA and OPS lettering in dark mode. */}
          <Image
            src="/adlc-loop.png"
            alt=""
            width={1850}
            height={906}
            className="pointer-events-none absolute inset-0 hidden h-auto w-full invert dark:block"
            style={{
              mask: "linear-gradient(white, white) 22% 51% / 13% 11% no-repeat, linear-gradient(white, white) 79% 51% / 11% 11% no-repeat",
            }}
          />
        </div>
        <figcaption className="mt-2 text-sm text-ink-soft">
          Diagram from dbt Labs&apos;{" "}
          <a
            href="https://www.getdbt.com/resources/the-analytics-development-lifecycle"
            target="_blank"
            rel="noopener noreferrer"
          >
            Analytics Development Lifecycle
          </a>
          .
        </figcaption>
      </figure>
      <p>
        The loop has eight stages. Plan, develop, test and deploy are how a
        change gets made. Operate, observe, discover and analyse are how
        it&apos;s run and used. Each has a home in this project, and most have
        a chapter of this guide:
      </p>
      <ul>
        <li>
          <strong>Plan.</strong> Agree the question, the definition and who
          owns it before building. See{" "}
          <Link href="/learn/model-design">Designing models</Link>.
        </li>
        <li>
          <strong>Develop.</strong> Write the change as code on a branch,
          following shared conventions, and open a pull request. See{" "}
          <Link href="/learn/git-and-prs">Git &amp; pull requests</Link>.
        </li>
        <li>
          <strong>Test.</strong> Data tests and automated checks catch problems
          before the change reaches anyone who relies on it. See{" "}
          <Link href="/learn/tests-and-docs">Tests &amp; documentation</Link>.
        </li>
        <li>
          <strong>Deploy.</strong> Merging to <code>main</code> releases the
          reviewed change automatically. See{" "}
          <Link href="/learn/merge-to-production">From merge to production</Link>.
        </li>
        <li>
          <strong>Operate.</strong> Scheduled builds in GitHub Actions keep the
          models up to date, and the team recovers when one fails.
        </li>
        <li>
          <strong>Observe.</strong> Run history and test results catch errors
          before users do. See{" "}
          <Link href="/learn/observing-production">Observing production</Link>.
        </li>
        <li>
          <strong>Discover.</strong> Model names follow one grammar, so a
          name tells you its job, what it&apos;s about and often which rows it
          keeps, before you open it. The project is open source, so anyone, or an AI tool, can
          search the whole thing to find what already exists. See{" "}
          <Link href="/learn/model-naming">Reading model names</Link> and{" "}
          <Link href="/learn/finding-models">Finding and reusing models</Link>.
        </li>
        <li>
          <strong>Analyse.</strong> Query the marts to answer questions. See{" "}
          <Link href="/learn/analytical-tables">Understanding analytical tables</Link>.
        </li>
      </ul>
      <p>
        Each stage is a chance to catch a mistake before it reaches someone who
        relies on the figures. Skip planning and you build the wrong
        definition. Skip testing and the first sign of a broken join is a
        dashboard that looks wrong. Skip discovery and you build a second
        version of something that already exists. The cost of a mistake grows
        the later in the loop it&apos;s found.
      </p>
      <p>
        The two halves join because using data shows what needs to change. An exploratory analysis turns up a measure worth
        tracking every month, and at that point it re-enters the loop at plan.
        The measure is agreed with the people who&apos;ll rely on it, built as
        a model, tested and released for others to find.
      </p>
      <p>
        When feedback from users leads to a change, the team updates the
        shared model, and every analysis that uses it picks up the revised
        definition when it refreshes. The project&apos;s 8,000-plus data tests
        make that safe: they check that the change hasn&apos;t broken anything
        else that depends on the model.
      </p>
      <p>
        The paper also names three roles in the loop: engineers, who build
        reusable data assets; analysts, who investigate and recommend; and
        decision-makers, who act on the results. It treats these as roles
        anyone can take on, not job titles, and argues they work best as
        peers in one shared workflow instead of handing work over and
        waiting. The best practitioners can wear all three hats: building the
        model, analysing what it shows and knowing what decision it needs to
        support. The best workflows let as many people as possible do the
        same.
      </p>

      <h2>Each shared model makes the next question quicker</h2>
      <p>
        Does all this sound like overhead? It can be, the first time. A
        worksheet is often the quickest way to answer a request once. But stakeholders often come back for updated
        figures, other teams ask similar questions and colleagues want to
        build on earlier work. If the SQL lives in someone&apos;s worksheet,
        you can spend more time finding the right script than answering the
        question. You might never know someone has already done the work.
      </p>
      <p>
        In the dbt project, you start by searching the catalogue for what
        already exists. The model&apos;s SQL, documentation and tests tell you
        whether its definition fits your question, and Git shows who wrote it
        and how it&apos;s changed. You don&apos;t have to wait for someone to
        send you their latest copy.
      </p>
      <p>
        As more people contribute models, the shared layer covers more of
        what stakeholders ask about. Our aim is to answer most new questions
        by joining concepts the team has already defined and tested. The
        time we invest in building useful data models pays off each time
        another analyst uses them to answer a new question.
      </p>
      <p>
        The next chapter, <Link href="/learn/analysts-and-dbt">Analysts and
        dbt</Link>, covers where analysts fit in that shared project. After
        that, <Link href="/learn/git-and-prs">Git &amp; pull requests</Link>{" "}
        shows how a change goes in.
      </p>

      <Quiz
        questions={[
          {
            prompt: "A SQL model in these examples is…",
            options: [
              "A .sql file containing a single SELECT statement",
              "A .sql file containing the CREATE TABLE and INSERT statements for a table",
              "The YAML file that defines a table's columns and tests",
              "Any SQL file in the repo, including helper scripts",
            ],
            answer: 0,
            explain:
              "A SQL model describes a result with SELECT, and dbt generates the database commands around it. The YAML next to it documents and tests the model, but isn't the model.",
          },
          {
            prompt: "How does dbt know which order to build models in?",
            options: [
              "The order models are listed in dbt_project.yml",
              "It reads the ref() calls in each model and derives the dependency graph",
              "Folder order: raw, then staging, then modelling, and so on",
              "A run-order file maintained alongside the models",
            ],
            answer: 1,
            explain:
              "dbt uses the declared dependencies to order the selected resources. Folder order has no effect on build order.",
          },
        ]}
      />
    </LessonShell>
  );
}
