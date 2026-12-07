import type { Metadata } from "next";
import Link from "next/link";
import { LessonShell } from "@/components/LessonShell";
import { CodeBlock } from "@/components/CodeBlock";
import { Quiz } from "@/components/Quiz";
import { Callout } from "@/components/Callout";
import { LessonQuote } from "@/components/LessonQuote";
import { MartShapeCompare } from "@/components/MartShapeCompare";
import { AsthmaLayers, SusLayers } from "@/components/LayerFlow";
import {
  FourStates,
  PopulationNesting,
  SchemaShapes,
  ScopeLevels,
  TimeBasisTimeline,
} from "@/components/ModelDesignDiagrams";

export const metadata: Metadata = { title: "Designing models" };

export default function Page() {
  return (
    <LessonShell
      section="learn"
      slug="model-design"
      kicker="Learn 10"
      title="Designing models"
      lede="Designing a model means deciding what its rows represent and which model owns each rule behind them. Done well, each definition lives in one place you can change, and analysts get tables they can use without rebuilding the joins themselves."
      minutes={30}
    >
      <h2>Start from what the project is still missing</h2>
      <p>
        While you&apos;re getting to know the project, it can help to write
        down what the existing models don&apos;t do yet before you add any
        files. It might be a new time window, a clinical measure nobody has
        built, or a new way for a product to combine models that already exist.
        Once you know the models well, you&apos;ll do this in your head.
      </p>
      <p>
        A quick check is also worth doing early on: can someone describe one
        person who should be in the population and one who shouldn&apos;t? If
        not, the population probably isn&apos;t ready to become SQL. Modelling
        can&apos;t fix a definition nobody has agreed.
      </p>
      <p>
        Say a waiting-list dashboard needs a new provider summary, and the
        project already has good pathway records. Leave the pathway definition
        alone so other work can keep using it, and give the summary its own
        stated grain. You don&apos;t have to predict every future report. You do
        have to stop the first report&apos;s filters leaking into a model that
        everyone else treats as the shared definition.
      </p>

      <h2>Worked example: the models behind an asthma dashboard</h2>
      <p>
        Imagine a ticket asking for an asthma dashboard: people on the
        register, recent asthma management, prescribing measures, demographic
        breakdowns and practice context. The dashboard is hypothetical, but the
        models it would draw on are real ones from the project. The{" "}
        <Link href="/learn/finding-models">Finding models</Link> lesson follows
        the same scenario from the point of view of someone looking for these
        models. This lesson looks at why they&apos;re built the way they are.
      </p>
      <p>
        The quickest route is a single query or model that reaches into clinical
        records, medication orders and registration data and returns exactly
        those columns. It would close the ticket. The cost comes later. If the
        register&apos;s rules are written inside that query, that&apos;s the only
        place they exist. The next person who needs the asthma register has to
        dig it out of a dashboard query, or write their own and hope it matches.
      </p>

      <h3>Why it works: an asymmetry between rates of change</h3>
      <p>
        The alternative is to split the work into layers: models that prepare
        evidence, models that define concepts, and models that assemble
        products. The reason layering works is an asymmetry between rates of
        change. The
        parts of an analytical product don&apos;t change at the same speed, and
        the slowest parts are the ones everything else depends on.
      </p>
      <p>Take the parts of the asthma dashboard:</p>
      <table>
        <thead>
          <tr>
            <th>Part</th>
            <th>Changes when</th>
            <th>How often</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>SABA codes</td>
            <td>A new SNOMED release</td>
            <td>Every few weeks</td>
          </tr>
          <tr>
            <td>Dashboard layout and filters</td>
            <td>Its users ask for something</td>
            <td>Constantly while it&apos;s built, then rarely</td>
          </tr>
          <tr>
            <td>Prescribing measures</td>
            <td>Prescribing guidance changes</td>
            <td>Occasionally</td>
          </tr>
          <tr>
            <td>Register definition</td>
            <td>QOF business rules or clinical guidance change</td>
            <td>About once a year</td>
          </tr>
          <tr>
            <td>Ethnicity and practice rules</td>
            <td>The derivation itself is revised</td>
            <td>Hardly ever</td>
          </tr>
        </tbody>
      </table>
      <p>
        A single dashboard changes a lot while it&apos;s being built, then
        mostly settles. But new products keep arriving, each with its own burst
        of change, so the product layer as a whole never stops moving. That
        gives the goal: stable foundations that change only as often as they
        need to, supporting a product layer on top that can move as fast as
        its users want.
      </p>
      <p>
        The speeds line up with how much depends on each part. The register
        changes about once a year, and every product that counts asthma relies
        on it. The dashboard changes most while it&apos;s new, and nothing
        relies on it.
      </p>
      <table>
        <thead>
          <tr>
            <th />
            <th>Slow: shared definitions</th>
            <th>Fast: products</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>How often it changes</td>
            <td>Once a year or less</td>
            <td>Constantly while being built, then on request</td>
          </tr>
          <tr>
            <td>What triggers a change</td>
            <td>Clinical guidance, QOF business rules</td>
            <td>A request from the product&apos;s users</td>
          </tr>
          <tr>
            <td>Who has to agree</td>
            <td>Clinical leads and domain owners</td>
            <td>The product&apos;s users</td>
          </tr>
          <tr>
            <td>What depends on it</td>
            <td>Every product that counts asthma</td>
            <td>Usually one dashboard</td>
          </tr>
          <tr>
            <td>Cost of a mistake</td>
            <td>Every downstream count is wrong</td>
            <td>One dashboard looks wrong</td>
          </tr>
        </tbody>
      </table>
      <p>
        The project&apos;s{" "}
        <Link href="/learn/data-layers">data layers</Link> are built around
        that asymmetry. Each part of the asthma dashboard lives in the layer
        that matches how often it changes and how much depends on it:
      </p>
      <table>
        <thead>
          <tr>
            <th>Layer · database</th>
            <th>Asthma model</th>
            <th>Changes when</th>
            <th>What depends on it</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              Published · <code>PUBLISHED_REPORTING__DIRECT_CARE</code>
            </td>
            <td>
              <code>asthma_dashboard_base</code>
            </td>
            <td>Its users ask for something</td>
            <td>One dashboard</td>
          </tr>
          <tr>
            <td>
              Reporting · <code>REPORTING</code>
            </td>
            <td>
              <code>fct_person_asthma_register</code>
            </td>
            <td>QOF rules or clinical guidance change</td>
            <td>Every product that counts asthma</td>
          </tr>
          <tr>
            <td>
              Modelling · <code>MODELLING</code>
            </td>
            <td>
              <code>int_asthma_diagnoses_all</code>,{" "}
              <code>int_asthma_medications_all</code>
            </td>
            <td>The way evidence is found changes</td>
            <td>Every register and measure that uses the evidence</td>
          </tr>
          <tr>
            <td>
              Staging · <code>STAGING</code>
            </td>
            <td>
              <code>stg_reference_combined_codesets</code>
            </td>
            <td>A new SNOMED release, as data</td>
            <td>Every model that uses a code set</td>
          </tr>
        </tbody>
      </table>
      <p>
        A change only spreads to the models downstream of it, the ones that
        read from it. And one rule holds firm: nothing shared reads from
        published. So a product change can never reach a shared definition,
        while a change to a shared definition reaches every product built on
        it:
      </p>
      <ul>
        <li>
          <strong>A change in published stays there.</strong> When the
          dashboard&apos;s users ask for a PCN breakdown and a six-month view of
          SABA prescribing, only <code>asthma_dashboard_base</code> changes.
          Nothing reads from it except the dashboard, so nothing else can break.
          The register in <code>REPORTING</code> isn&apos;t opened, so nobody
          has to check the clinical definition again.
        </li>
        <li>
          <strong>A change in reporting is made once and spreads.</strong>{" "}
          When the QOF rules change, the rule is updated in{" "}
          <code>fct_person_asthma_register</code>. On the next run, every
          published model built on it picks up the change. Nobody has to find
          the rule inside each dashboard query, and the evidence models
          don&apos;t change.
        </li>
        <li>
          <strong>A code set change spreads without any edits.</strong> New
          SABA codes arrive as rows in staging. They flow through modelling and
          reporting to the dashboard on the next run, and nobody edits a model.
          That&apos;s why code sets can change fastest of all and still sit at
          the bottom: they change data, not SQL.
        </li>
      </ul>
      <p>
        Without the layers, the asymmetry works against you. In one query,
        every fast change passes through the slow definition, so everything
        moves at the pace of the fastest part. Either each dashboard tweak gets
        the review a clinical definition deserves, which is slow, or it gets the
        review a dashboard tweak deserves, which is risky.
      </p>
      <p>
        If everything changed at the same speed, separating it would buy much
        less. The asymmetry is what makes the separation worth its extra models.
      </p>

      <AsthmaLayers />

      <p>
        Read left to right, the diagram follows what dbt calls the arc from{" "}
        <em>source-conformed</em> to <em>business-conformed</em> data. On the
        left, tables are shaped by the systems that supplied them: GP records,
        in the form the source sends. On the right, they&apos;re shaped by
        definitions the organisation agreed, such as a register or a dashboard.
        Each layer moves the data one step along that arc, and each builds into
        its own Snowflake database. dbt describes the arc in its guide to{" "}
        <a href="https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview">
          how they structure dbt projects
        </a>
        , and the <Link href="/learn/data-layers">data layers</Link> lesson
        quotes it.
      </p>

      <h3>Staging cleans each source once, for every use</h3>
      <p>
        <code>stg_olids_observation</code> and{" "}
        <code>stg_olids_medication_order</code> hold every GP observation and
        medication order, cleaned and typed the same way for everyone.{" "}
        <code>stg_reference_combined_codesets</code> holds the code sets,
        including the asthma diagnosis and treatment clusters. Nothing in this
        layer knows about asthma. The same staged observations feed every
        register in the project.
      </p>
      <p>
        That&apos;s the test for staging: a change has to suit every use of the
        source. Fixing a source&apos;s date format passes. Keeping only asthma
        codes doesn&apos;t, because the diabetes register reads the same table.
      </p>

      <h3>Intermediate models prepare the evidence</h3>
      <p>
        <code>int_asthma_diagnoses_all</code> finds asthma diagnosis and
        resolution evidence, at one row per observation.{" "}
        <code>int_asthma_medications_all</code> collects asthma medication
        orders, at one row per order. You can count rows in both, but that
        doesn&apos;t make them facts in the reporting sense. Their job is to
        prepare evidence for other models, and their names and grains say so.
      </p>
      <p>
        This keeps the register readable too. The register doesn&apos;t need the
        mechanics of finding coded observations and medication orders. It can
        focus on the rule that defines membership: the age threshold, an active
        diagnosis and recent medication evidence. A reviewer can read that rule
        without first untangling the extraction logic.
      </p>

      <h3>The reporting fact defines register membership</h3>
      <p>
        <code>fct_person_asthma_register</code> finishes the definition, at one
        row per included person. It combines the prepared evidence, applies the
        inclusion criteria, and keeps the dates, codes and criterion flags that
        explain each result.
      </p>
      <p>
        The <code>fct_</code> prefix describes the role of the result, not how
        early its rows became countable. Register membership is the subject
        being measured. A person&apos;s ethnicity or current practice gives
        context about people already on the register, so those models play a
        dimensional role.
      </p>

      <h3>The published model assembles the dashboard</h3>
      <p>
        The dashboard also wants SABA prescribing, other management measures,
        demographics and organisational fields. Bolt all of that onto the
        register and a reusable clinical fact changes every time one product
        does.
      </p>
      <p>
        Instead, give each extra clinical subject its own reporting model at a
        declared grain. A published model like{" "}
        <code>asthma_dashboard_base</code> then combines the register, the
        prescribing and management facts, and whichever dimensions the
        dashboard uses, in exactly the shape it needs. It owns the
        product&apos;s filters, audience policy, column names and final grain.
        It can change with the dashboard while the register stays put.
      </p>
      <p>
        That makes a published model thin. Combining several shared models is
        exactly its job, but it rarely needs a business concept of its own. If
        you find yourself writing a clinical rule or a new definition in one,
        it probably belongs in a shared model where other products can use it.
        The exceptions are rules that are only true for this product, such as
        an audience filter.
      </p>
      <p>
        Another asthma question can now combine the same register, measures and
        person dimensions differently, without digging their logic out of a
        dashboard query. A genuinely different question, with another time
        window, threshold or population rule, can build its new concept from the
        evidence models and leave the established register alone. The DAG then
        shows the shared foundations and exactly where the new definition
        branches off.
      </p>

      <h2>A second example: an acute activity report</h2>
      <p>
        Many analysts come to the project from acute data, and a typical SUS
        report looks nothing like a register. Imagine a monthly admissions
        report that counts hospital activity by provider, point of delivery
        and specialty. Its rows are events, not people. As with the asthma
        dashboard, the report is hypothetical and the models underneath it are
        real.
      </p>
      <p>
        The quickest route is again a single query. It reads the SUS spell and
        episode tables, decides what counts as a spell, maps each one to a POD
        group, filters to the commissioner and groups by month and provider.
        As with the asthma dashboard, that works until the next report needs
        the same spells, and then the spell rules have to be dug out or written
        again.
      </p>

      <SusLayers />

      <h3>Same layers, a different grain</h3>
      <p>
        Staging keeps the latest submitted version of each spell.{" "}
        <code>int_sus_apc_encounter</code> combines those spells with their
        episodes and adds dictionary labels for specialty, HRG, admission
        method and discharge, keeping one row per hospital spell. That&apos;s
        also the place to add each spell&apos;s POD group, from{" "}
        <code>stg_reference_pod_group_mapping</code>, alongside the other
        labels. <code>obt_encounter_apc</code> is the wide reporting mart at
        the same grain, with current PCN and neighbourhood fields added. Every
        admitted-care report, and every analyst, can count from it.
      </p>
      <p>
        This is the textbook case for dimensional modelling. Each spell is an
        event, so the fact has one row per spell, described by dimensions such
        as provider, specialty, date and POD. Population health stretches that
        pattern to fit registers. Acute activity fits it as it stands.
      </p>
      <p>
        The report is a published model at a much coarser grain: one row per
        month, provider, POD group and specialty. It owns that aggregation, the
        commissioner filter and its column names. It doesn&apos;t own the POD
        groups: they&apos;re already columns in the mart. SUS data is used for
        secondary purposes, so it builds in{" "}
        <code>PUBLISHED_REPORTING__SECONDARY_USE</code>. The spell definition
        stays in the layers below.
      </p>

      <h3>The same asymmetry, in acute reporting</h3>
      <table>
        <thead>
          <tr>
            <th>Part</th>
            <th>Changes when</th>
            <th>How often</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Specialty, HRG and other dictionary lookups</td>
            <td>A new NHS Data Dictionary or HRG release</td>
            <td>A few times a year, as data</td>
          </tr>
          <tr>
            <td>POD groups</td>
            <td>Contracting agrees a new grouping</td>
            <td>Occasionally, as data</td>
          </tr>
          <tr>
            <td>Spell definition</td>
            <td>The SUS feed or the rules for building spells change</td>
            <td>Rarely</td>
          </tr>
          <tr>
            <td>The monthly report</td>
            <td>Its users ask for something</td>
            <td>Constantly while it&apos;s built, then on request</td>
          </tr>
        </tbody>
      </table>
      <p>
        The spell definition changes rarely, and every admitted-care report
        depends on it. Each report changes more often, and nothing depends on
        it. POD groups show how to keep a shared rule out of report SQL. They
        aren&apos;t a <code>case</code> expression in each report. Contracting
        maintains them in the POD Group Manager app, they arrive through{" "}
        <code>stg_reference_pod_group_mapping</code>, and they&apos;re joined
        once in the spell models, so the wide mart carries them for everyone. A
        regrouping reaches every report on the next run, and no SQL changes.{" "}
        <code>obt_encounter_apc</code> doesn&apos;t carry POD groups yet, so
        the diagram shows that join dashed.
      </p>

      <h3>Watch the grain</h3>
      <p>
        Activity data makes grain mistakes easy. One spell can contain several
        episodes, so counting episode rows overstates admissions. The spell
        model settles that once, so no report has to.
      </p>
      <p>
        The same spells also serve population health.{" "}
        <code>int_segmentation_acute_activity</code> turns them into one row
        per person, counting A&amp;E attendances and non-elective admissions
        over 12 months. <code>fct_person_complex_adults</code> combines that
        with registers, frailty and GP activity to find adults with both
        clinical complexity and high service use. One spell definition gives
        two very different shapes: activity by provider for acute reporting,
        and activity per person for population health.
      </p>
      <p>
        A product can then combine the branches. A complex adults dashboard,{" "}
        <code>complex_adults_dashboard_base</code> in the diagram, could take
        the cohort from <code>fct_person_complex_adults</code>, each
        member&apos;s admissions from <code>obt_encounter_apc</code> and their
        age, practice and deprivation from{" "}
        <code>dim_person_demographics</code>. It joins three shared models and
        defines nothing new. The cohort, the spell and the demographics are all
        owned further down, so the dashboard model stays thin, and a change to
        any of them reaches it on the next run.
      </p>
      <p>
        Its grain needs a decision, though. The cohort has one row per person
        and the spells have one row per spell, so joining them gives one row per
        spell for each cohort member, and people with no admissions disappear
        unless the join keeps them. The product decides which shape the
        dashboard needs, and its description says which one it chose.
      </p>
      <p>
        SUS also arrives with a lag, so the latest weeks undercount. Any model
        that counts activity over a window should say which window it uses.
        The description of <code>int_segmentation_acute_activity</code> does:
        the 12 months ending at the last completed month-end, unless a
        reporting date is set.
      </p>

      <h2>Say what one row is, who qualifies and as of when</h2>
      <p>
        Each model in those examples says what its rows are. Nobody using{" "}
        <code>fct_person_asthma_register</code> should need to read its SQL to
        know who&apos;s in it.
      </p>
      <LessonQuote
        attribution="Fred Brooks"
        work="The Mythical Man-Month"
        href="https://en.wikipedia.org/wiki/The_Mythical_Man-Month"
      >
        Show me your flowcharts and conceal your tables, and I shall continue to
        be mystified. Show me your tables, and I won&apos;t usually need your
        flowcharts; they&apos;ll be obvious.
      </LessonQuote>
      <p>
        Brooks was writing in 1975, and partly about documentation. Flowcharts
        were how programs were usually explained to the people who read and
        maintained them, and his point was that a description of the data
        explains more than a diagram of the logic. Swap &quot;flowcharts&quot;
        for &quot;SQL&quot; and it describes a dbt project: a model&apos;s
        documented rows tell a reader more than its query does.
      </p>
      <p>
        It&apos;s also a point about design. He was arguing that the shape of
        the data is the design: once you know exactly what the tables
        hold, the logic that fills them is mostly obvious. A few lines later he
        puts it more bluntly: &quot;Representation is the essence of
        programming.&quot;
      </p>
      <p>
        For a dbt model, that means deciding the table before writing the
        query. Settle what one row is, who qualifies and as of when, and most
        of the SQL follows. The grain tells you what to group by. The population
        tells you what to filter on. The time basis tells you which dates to
        compare against. When a model is hard to write or hard to read, the
        problem is often not the SQL. Nobody has decided what one row should
        be.
      </p>
      <p>
        It works for readers too. A table with clearly defined rows, which
        keeps the evidence behind each result, explains its own logic.{" "}
        <code>fct_person_asthma_register</code> carries each person&apos;s
        latest diagnosis, resolution and medication dates next to{" "}
        <code>is_on_register</code>. A reader can check why someone is on the
        register, and whether the model answers their question, without opening
        the SQL.
      </p>
      <p>
        That&apos;s the standard to aim for. A well-designed project
        shouldn&apos;t need long documents or diagrams to explain how its
        models fit together. A reader should be able to see it from each
        table&apos;s intent: its name, its primary key and the short
        description in its YAML. If a model needs pages of explanation before
        anyone can use it, the design usually isn&apos;t clear yet, and longer
        docs won&apos;t fix that.
      </p>

      <h3 id="population-time-and-grain-define-one-row">
        Grain, population and time basis
      </h3>
      <p>
        Every model should be able to answer three questions. One row per what?
        Which records qualify? As of when? Those answers are its grain,
        population and time basis. When you&apos;re new to the project, it&apos;s
        worth writing the answers down before you write any SQL. The{" "}
        <Link href="/learn/analytical-tables">foundations chapter</Link> covers
        grain and join multiplicity. This is where you use them.
      </p>
      <p>
        &quot;One row per person&quot; is only the start. Is that every
        registered person, or only people on the register? Is prescribing
        assessed over the last year or over a fixed reporting period? Can
        someone with missing evidence appear? Each answer gives you a different
        population, and every version would pass a uniqueness test on the person
        key.
      </p>
      <PopulationNesting />
      <p>
        Several of these are useful populations in their own right. The NICE
        asthma indicators IND189, IND272, IND273 and IND316 all start from
        people aged 5 or over with an unresolved diagnosis, whether or not
        they&apos;re treated. The treated register is a different, narrower
        population.
      </p>
      <p>
        There&apos;s no single correct answer to &quot;who has asthma?&quot;
        that holds for every question. A prevalence count, a treatment
        indicator and a vaccination programme each need a different
        population, and each is right for its purpose. So the aim isn&apos;t to
        settle on one definition. It&apos;s to give each population that
        people use a home, a clear name and a description of who&apos;s in it.
        The mistake is picking one when you meant another, and a uniqueness
        test won&apos;t catch that, because they all pass it.
      </p>
      <p>
        The unresolved-diagnosis population is also defined once. The four
        indicators share it through one macro,{" "}
        <code>nice_asthma_diagnosis_population</code>, instead of each writing
        its own version of &quot;unresolved&quot;.
      </p>

      <h3>Say which point in time the rows describe</h3>
      <p>
        Grain doesn&apos;t tell you whether rows describe the present, a history
        or a reference date. Two models can both hold one row per person and
        answer different questions. A current-state model describes what&apos;s
        true when the project runs. A historical model records how something
        changed. A point-in-time model rebuilds what was true, or known, on a
        reference date you give it.
      </p>
      <table>
        <thead>
          <tr>
            <th>Time basis</th>
            <th>What one row means</th>
            <th>Typical use</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Current</td>
            <td>The latest valid state for an entity at build time</td>
            <td>Operational lists and current population views</td>
          </tr>
          <tr>
            <td>Historical</td>
            <td>A state, event or relationship during a recorded interval</td>
            <td>Change over time and audit</td>
          </tr>
          <tr>
            <td>Point in time</td>
            <td>The result for an entity at a declared reference date</td>
            <td>Cohort comparison and reproducible reporting periods</td>
          </tr>
        </tbody>
      </table>
      <TimeBasisTimeline />
      <p>
        Population health trips over this all the time. Someone&apos;s current
        practice may not be the practice responsible for them at the end of the
        reporting period. Their age today isn&apos;t their age when a criterion
        was assessed. A result meant to reproduce what was known last March
        can&apos;t include a diagnosis first recorded next month. A retrospective
        clinical view might deliberately use later-recorded evidence about
        earlier events, and that&apos;s fine. Just say which one your model is.
      </p>
      <p>
        <code>dim_person_current_practice</code> is deliberately current. Use it
        when today&apos;s practice relationship is what you need. The{" "}
        <code>pit_*_register</code> family promises register membership
        evaluated at a point in time you supply. The prefix is a warning as much
        as a name: dates, eligibility and evidence all have to be read against
        the same reference date.
      </p>
      <p>
        A date column doesn&apos;t make a model point-in-time correct. Stamp a{" "}
        <code>snapshot_date</code> on today&apos;s register and you&apos;ve
        labelled the rows. You haven&apos;t recreated the historical population.
      </p>

      <h2>Define each concept once, then combine concepts in marts</h2>
      <p>
        The asthma register and the dashboard model do different jobs:
      </p>
      <ul>
        <li>
          <strong>Definition.</strong> The rule that decides what a concept
          means, and the tests that protect it.
        </li>
        <li>
          <strong>Delivery.</strong> Putting established concepts together in a
          shape analysts can use.
        </li>
      </ul>
      <p>
        A model can be wide and convenient without defining every concept in
        it.{" "}
        <strong>
          Define concepts independently and compose them generously.
        </strong>{" "}
        If every analyst has to rediscover the right models and rebuild the
        same joins, the project hasn&apos;t removed any complexity. It has handed
        it to them.
      </p>
      <p>
        <code>obt_person_activity</code> gives one row per{" "}
        <code>sk_patient_id</code>, covering recent A&amp;E, admitted patient,
        outpatient and GP activity. A separate model summarises each dataset and
        owns that dataset&apos;s rules:
      </p>
      <CodeBlock
        lang="sql"
        title="obt_person_activity, simplified"
        code={`select
    person.sk_patient_id,
    ae.ae_tot_12mo,
    apc.apc_12mo,
    op.op_att_tot_12mo,
    gp.gp_app_tot_12mo
from {{ ref('dim_person_demographics_basic') }} as person
left join {{ ref('fct_person_sus_uec_recent') }} as ae
    using (sk_patient_id)
left join {{ ref('fct_person_sus_apc_recent') }} as apc
    using (sk_patient_id)
left join {{ ref('fct_person_sus_op_recent') }} as op
    using (sk_patient_id)
left join {{ ref('fct_person_gp_recent') }} as gp
    using (sk_patient_id)`}
      />
      <p>
        The wide model owns the composition and its person grain, and nothing
        else. It doesn&apos;t redefine an A&amp;E attendance, an admission or a
        GP appointment. Each of those can change, and be tested, on its own.
      </p>

      <h3>Build each mart around one core concept</h3>
      <p>
        A reporting mart is a business-defined entity or concept at a
        documented grain. It should carry the context analysts usually need.
      </p>
      <p>
        <code>dim_person_demographics</code> is one current row per person. It
        includes age, gender, ethnicity, language, practice, geography and
        deprivation, because people analyse those together all the time. Doing
        those joins once, in the project, beats asking every analyst to rebuild
        them and hoping they all do it the same way.
      </p>
      <p>
        The width works for two reasons. The extra columns keep the core grain
        intact, and people use them together. And the derivations still live
        where they&apos;re owned. The mart presents ethnicity and practice, but
        the rules that produce them stay in their own models.
      </p>
      <p>
        Coded categories follow the same idea. Keep the code when it helps with
        traceability, filtering or joins, but don&apos;t make analysts look up
        what it means. An analyst-facing mart should also carry the
        authoritative label, from the source or from a shared reference model. A
        narrow modelling block can keep only the code if a downstream mart adds
        the label. If no authoritative description exists, don&apos;t invent
        one, and don&apos;t bury a maintained mapping in a local{" "}
        <code>case</code> expression.
      </p>

      <h2>Facts, dimensions and the reporting taxonomy</h2>
      <p>
        The <code>fct_</code> and <code>dim_</code> prefixes separate models
        that establish what you&apos;re analysing from models that describe it.
        The terms come from Kimball&apos;s dimensional modelling. Population
        health stretches them past the classic transaction fact, but the roles
        still hold.
      </p>

      <h3>Who int_, fct_ and dim_ models are for</h3>
      <p>
        An <code>int_</code> model prepares data for other dbt models. A{" "}
        <code>fct_</code> or <code>dim_</code> model is a reporting mart that
        analysts can query directly, with a documented population, time basis
        and grain. None of the three prefixes describes a physical shape.
      </p>
      <table>
        <thead>
          <tr>
            <th>Question</th>
            <th>
              <code>int_</code>
            </th>
            <th>
              <code>fct_</code> / <code>dim_</code>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Purpose</td>
            <td>Prepare or reshape data, or isolate one concern</td>
            <td>Offer a business-ready subject for analysis</td>
          </tr>
          <tr>
            <td>Typical consumers</td>
            <td>Other dbt models</td>
            <td>Analysts and downstream reporting models</td>
          </tr>
          <tr>
            <td>Shape</td>
            <td>Whatever grain the modelling step needs</td>
            <td>A documented core entity or concept at a useful grain</td>
          </tr>
          <tr>
            <td>Context</td>
            <td>Enough to do its modelling job</td>
            <td>Enough to use the subject without rebuilding routine joins</td>
          </tr>
        </tbody>
      </table>
      <p>
        <code>int_hba1c_latest</code> holds one selected HbA1c result per
        person, which sounds a lot like a mart. It stays <code>int_</code>{" "}
        because its job is to feed registers and care-process models.{" "}
        <code>fct_person_diabetes_register</code> publishes register membership
        as the thing analysts count, validate and break down.
      </p>

      <Callout kind="tip" title="Two decisions, in order">
        <p>
          First decide whether it&apos;s a modelling block or a business-ready
          mart. If it&apos;s a mart, ask one more question. Does it establish
          the subject being measured? That&apos;s <code>fct_</code>. Does it
          describe some other entity? That&apos;s <code>dim_</code>.
        </p>
      </Callout>

      <h3>Choose fct_ or dim_ by the model&apos;s main job</h3>
      <p>
        A model that records the subject of analysis is a fact. A model that
        describes it is a dimension. The{" "}
        <Link href="/learn/analytical-tables#facts-record-the-subject-dimensions-provide-context">
          facts and dimensions example
        </Link>{" "}
        starts with appointments and moves on to clinical states. The asthma
        register records membership, the subject of analysis. Ethnicity and
        practice describe the people in it. Name a model for its main job, even
        if another analysis uses it differently.
      </p>
      <p>
        Sometimes the subject is a relationship. Register membership links a
        person to a clinically defined population. A registration history links
        a person to an organisation over a date range. Keep these at their
        natural grain. Flatten them into a person model too early and you lose
        dates, force arbitrary choices, or make several relationships that hold
        at once look like a single attribute.
      </p>

      <h3>Wide marts still use facts and dimensions</h3>
      <p>
        Kimball&apos;s roles apply to wide marts too. Each fact has a declared
        grain, shared dimensions give consistent context, and the relationships
        are documented and tested. What changes is the physical layout: dbt
        makes the routine joins once, so consumers don&apos;t have to.
      </p>
      <LessonQuote
        attribution="Ralph Kimball"
        work="A Dimensional Modeling Manifesto"
        href="https://www.kimballgroup.com/1997/08/02/a-dimensional-modeling-manifesto/"
      >
        The dimensional model is the only viable technique for achieving both
        user understandability and high query performance in the face of
        ever-changing user questions.
      </LessonQuote>
      <p>
        Kimball wrote this in 1997, when reporting often ran against designs
        copied from application databases, such as the one behind a GP clinical
        system. Those designs split data into many small tables so that each
        value is stored once, which keeps thousands of small updates fast and
        consistent. An analytical warehouse has the opposite workload: data
        arrives in batches, and queries read across millions of rows at once.
        Answering a simple question from a design built for updates means
        knowing how to join a dozen tables.
      </p>

      <SchemaShapes />

      <p>His argument has two halves.</p>
      <ul>
        <li>
          <strong>Understandability.</strong> In a dimensional model, every
          question has the same shape. Pick a fact, such as appointments or
          register membership, then slice it by any dimension, such as practice,
          age band or ethnicity. People learn that shape once.
        </li>
        <li>
          <strong>Performance.</strong> A query joins one fact table to a few
          small dimensions. Databases of the time could run that quickly, where
          a dozen-table join was slow.
        </li>
      </ul>
      <p>
        &quot;Ever-changing user questions&quot; is the point of both. A new
        question usually needs a new combination of facts and dimensions that
        already exist, not a new table. Nobody has to predict next year&apos;s
        questions when the tables are built.
      </p>
      <p>
        &quot;Only viable&quot; overstates it. Kimball was making the case
        against the main alternative of his day, and other designs, such as Data
        Vault, are in use now. But the two goals still hold: people should
        understand the tables, and queries should run fast.
      </p>
      <p>
        What has changed is the cost of meeting them. In 1997, storage was
        expensive, which was one reason to keep descriptive values in separate
        dimension tables and join them at query time, instead of copying them
        onto every fact row. Modern warehouses store data by column and
        compress repeated values, so copying a practice name onto a million rows
        costs little. Joins still cost compute, and every join is a chance to{" "}
        <Link href="/learn/analytical-tables#a-join-can-change-the-grain">
          fan out
        </Link>
        : if the table you join to has more than one row per key, each row
        you started with can come back several times. So wide marts keep
        Kimball&apos;s facts and dimensions as the design, and dbt makes the
        routine joins in advance, once, in reviewed and tested code instead of
        in every analyst&apos;s query.
      </p>

      <MartShapeCompare />
      <p>
        A join is only safe if the side you&apos;re joining in has one row per
        key. A selected ethnicity has one result per person, so it can go
        straight into a person-grain mart. Raw observations can&apos;t: they need
        selecting or summarising first. A registration history needs a date as
        well as a key, because several practices can be correct for the same
        person at different times. If a join changes the grain and the model
        still claims one row per person, that&apos;s a bug. A{" "}
        <Link href="/learn/tests-and-docs#grain-tests-catch-duplicate-and-missing-keys">
          grain test
        </Link>{" "}
        on the model catches it on the next build.
      </p>
      <p>
        <code>dim_person_ethnicity</code> can stay the one model that selects a
        person&apos;s ethnicity, while several marts carry its{" "}
        <code>ethnic_group</code> column. The value repeats. The rule that picks
        it doesn&apos;t.
      </p>
      <p>
        A semantic layer can move this responsibility, defining joins and
        metrics centrally over narrower models. We have semantic views, but
        analysts don&apos;t query through them yet, so our reporting marts carry
        routine context themselves. dbt covers both patterns in its{" "}
        <a href="https://docs.getdbt.com/best-practices/how-we-structure/4-marts">
          marts guidance
        </a>
        .
      </p>

      <h2>Draw model boundaries around one job</h2>
      <p>
        Put everything in one model and the output is convenient, but one file
        hides several jobs. Split out every expression and you get a deep DAG of
        fragments nobody wants to touch. Aim for a boundary around one coherent
        concept, one grain or one reason to change.
      </p>
      <p>
        &quot;One model, one job&quot; doesn&apos;t mean one CTE or one
        calculation per model. A model can apply several transformations if
        they all serve one responsibility. The asthma dashboard showed why:
        parts that change at different speeds belong in different models.
      </p>
      <LessonQuote
        attribution="Robert C. Martin"
        work="The Single Responsibility Principle"
        href="https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html"
      >
        Gather together the things that change for the same reasons. Separate
        those things that change for different reasons.
      </LessonQuote>
      <p>
        The datasets in <code>obt_person_activity</code> change for different
        reasons. A&amp;E attendance shifts when valid-attendance rules or ECDS
        handling change. Emergency admissions depend on admission methods and
        spell construction. Outpatient activity has its own attendance and DNA
        handling. GP appointments come from another dataset with its own status
        vocabulary. Because each sits in its own model, a change to spell
        construction doesn&apos;t mean rechecking A&amp;E or GP selection.
      </p>

      <h3>When to give a definition its own model</h3>
      <p>
        Pull a definition into its own model when it&apos;s reused, has its own
        grain, needs its own tests or changes independently. Keep calculations
        together when they implement one rule. Line count doesn&apos;t decide
        it. A long model doing one job is fine. A short one doing three
        isn&apos;t.
      </p>

      <h3>Keep maintained definitions shared</h3>
      <p>
        If several models depend on a business definition, it needs one owner.
        A code set is part of a clinical definition, so reference the
        project&apos;s managed code sets instead of copying codes into each
        model. The SABA codes from the asthma example change every few weeks.
        Held in a code set, each update is one change that every measure
        picks up, and none of their SQL has to be edited. A maintained provider
        mapping works the same way. A change to the
        shared input then gets reviewed once, and the DAG shows everything that
        depends on it.
      </p>
      <p>
        Shared data goes in a shared model that others join to. Reused SQL goes
        in a macro. A project variable is only for a value supplied per run or
        per environment.
      </p>
      <p>
        A local calculation is different. Converting a duration from days to
        weeks inside one model doesn&apos;t need a model of its own. Selecting
        the latest qualifying observation, used in several places, might,
        because it has its own grain and clinical rules. And if a value defines
        one model&apos;s concept, keep it in that model, even if it might change
        one day. Moving a local literal into its own DAG node adds a hop and
        buys you nothing.
      </p>

      <h2>Stable shared models let products vary</h2>
      <p>
        The asthma example leaves two kinds of model behind. Stable domain
        models support many questions. A published model serves one product.
        Treat them differently, and shared definitions can improve deliberately
        while each product keeps responding to its own users.
      </p>

      <h3>Analysts rely on what a mart&apos;s rows and columns mean</h3>
      <p>
        Queries depend on a mart&apos;s name, population, time basis, grain and
        column meanings. The first few times you change a shared mart, it helps
        to stop and ask whether those queries would count or join rows
        differently afterwards. With practice you&apos;ll spot the risky
        changes straight away.
      </p>
      <p>
        Adding a descriptive column that keeps the grain is usually harmless.
        Changing one row per person to one row per person per month is not:
        every count and join can behave differently, even though the old
        columns are still there. Changing the definition of register membership
        is just as serious, because the rows now make a different clinical
        claim.
      </p>
      <p>
        If you need a new subject or time basis, a new model is usually clearer
        than quietly changing the old one. If the concept is unchanged and
        you&apos;re only adding an attribute, extending the existing mart is
        often simpler.
      </p>
      <p>
        It works the other way too. Fix a shared clinical definition in its
        reporting fact and the fix reaches every product that depends on it.
        Good design shows you the blast radius before you touch the SQL.
      </p>

      <h3>Keep similar concepts visibly apart</h3>
      <p>
        A new model has a cost. Ask the project how many people have asthma and
        it has at least four answers, all of them correct:
      </p>
      <table>
        <thead>
          <tr>
            <th>Model</th>
            <th>Who&apos;s in it</th>
            <th>Built for</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>fct_person_asthma_register</code>
            </td>
            <td>
              Aged 5 or over, unresolved diagnosis, treated in the last 12
              months
            </td>
            <td>The treated asthma register (NICE IND186)</td>
          </tr>
          <tr>
            <td>
              <code>fct_person_cyp_asthma_register</code>
            </td>
            <td>Under 18, same diagnosis and treatment rules</td>
            <td>Paediatric asthma management</td>
          </tr>
          <tr>
            <td>
              <code>int_flu_asthma</code>
            </td>
            <td>
              From 6 months old, an emergency admission at any time, or a
              diagnosis with medication in the campaign window. One row per
              person per campaign
            </td>
            <td>Flu vaccine eligibility</td>
          </tr>
          <tr>
            <td>
              <code>int_covid_asthma</code>
            </td>
            <td>
              Aged 5 or over, an admission in the last two years, or a
              diagnosis with inhaler use and two courses of steroids. One row
              per person per campaign
            </td>
            <td>The COVID vaccine risk group</td>
          </tr>
        </tbody>
      </table>
      <p>
        Each answers a different question, so each deserves to exist. The risk
        is what happens when someone can&apos;t tell them apart. They pick the
        first one they find, their count doesn&apos;t match a colleague&apos;s,
        and the meeting turns into reconciling numbers instead of discussing
        asthma care. After that, people stop trusting both models, and every
        report built on them.
      </p>
      <p>Four habits keep similar concepts apart:</p>
      <ul>
        <li>
          <strong>Extend before you add.</strong> If the need is the same
          population with one more attribute, add a column. A second model is
          justified when the population, grain or time basis really differs.
        </li>
        <li>
          <strong>Name the difference.</strong> <code>cyp</code> says children
          and young people. The <code>flu</code> and <code>covid</code> names say
          which programme agreed the rules. A model called{" "}
          <code>asthma_patients</code> says nothing about which asthma.
        </li>
        <li>
          <strong>Point to the neighbours.</strong> The register&apos;s
          description says that NICE counts people with a diagnosis whether or
          not they&apos;re treated, and points those counts at a different
          population. That one sentence stops someone using the register for a
          number it wasn&apos;t built to give.
        </li>
        <li>
          <strong>Keep one meaning per word.</strong> The same applies to
          columns. If <code>has_asthma</code> means the treated register in one
          mart and any diagnosis in another, a join between them gives a
          plausible answer that&apos;s wrong. Name the column after the
          population it comes from.
        </li>
      </ul>
      <p>
        A quick test can help: could an analyst choosing between your model and
        its neighbours pick the right one from the names and descriptions alone?
        If not, it&apos;s worth fixing the names and descriptions before you add
        anything else.
      </p>

      <h3>Put each rule at the level that agreed it</h3>
      <p>
        Where a rule lives depends on who agreed it: the whole organisation, one
        programme or one product. If the organisation agrees one way to report a
        measure, assign a current practice or interpret a clinical definition,
        that rule can live in a shared model, even though it&apos;s an
        organisational decision rather than a fact about the source data.
      </p>
      <ScopeLevels />
      <p>
        Programme rules are narrower. A respiratory programme might define its
        own labels, priority groups, thresholds and reporting periods. All of
        that belongs in dbt, in the programme&apos;s own folders or schemas,
        built on the shared asthma, prescribing and person models. The programme
        shouldn&apos;t change those shared models as if its reading of the
        domain were the only valid one.
      </p>
      <p>
        Product rules are narrower still. Shared person demographics support
        both direct-care and secondary-use products. The secondary-use published
        view applies opt-out filtering. That filter doesn&apos;t belong in the
        shared person model, because other lawful uses still need those people.
      </p>
      <p>
        A narrower consumer can compose, filter or extend a shared definition.
        It shouldn&apos;t quietly make its own requirement part of the shared
        definition for everyone else.
      </p>

      <h2>Keep clinical distinctions visible</h2>
      <p>
        A model can have a clear grain and the right owner and still hide a
        clinical distinction that matters.
      </p>

      <h3>Unknown is not the same as false</h3>
      <p>
        Clinical data often has to tell &quot;doesn&apos;t meet the
        definition&quot; apart from &quot;we don&apos;t have enough information
        to decide&quot;. A missing observation, an explicit negative result, a
        rule that doesn&apos;t apply and an exclusion are four different states.
      </p>
      <p>
        It&apos;s worth working out which states you need before you squash
        them into a boolean. A
        model might keep a result like <code>met</code>, <code>not_met</code>,{" "}
        <code>insufficient_data</code> or <code>not_applicable</code>, alongside
        a simpler flag for consumers who only want yes or no. That stops a
        missing record turning into a clinical conclusion.
      </p>
      <FourStates />
      <p>
        The population rule should say how nulls, missing evidence, exclusions
        and unresolved cases affect inclusion. Those decisions need tests, just
        like the grain.
      </p>

      <h3>Keep the evidence that explains a result</h3>
      <p>
        A bare flag with no dates, criteria or contributing values sends anyone
        checking it back into the SQL.
      </p>
      <p>
        <code>fct_person_diabetes_register</code> keeps diagnosis dates,
        criteria flags and contributing codes next to{" "}
        <code>is_on_register</code>, so a clinician can see why someone was
        included. <code>fct_person_resource_index</code> keeps actual and
        expected costs, registration exposure and imputation details next to the
        final index.
      </p>
      <p>
        A row should be able to answer &quot;why did I get this result?&quot;
        without anyone opening the SQL. That doesn&apos;t mean exposing every
        source column. It means not reducing an explainable decision to a
        verdict nobody can check.
      </p>

      <h2 id="naming-the-model">
        Give the result a name readers can interpret
      </h2>
      <p>
        Once purpose, population, time basis and grain are settled, apply the
        project&apos;s <Link href="/learn/model-naming">naming grammar</Link>.
        The shared clinical fact is named for its subject. The published
        dashboard model is named for its product. Read the name and description
        together. Neither should suggest the model covers more than it does.
      </p>

      <h2>Checklist for designing a model</h2>
      <p>
        Once these become habit you won&apos;t need a list. While you&apos;re
        starting out, it can help to run through it for each new model.
      </p>
      <ol>
        <li>
          <strong>Name the domain concept.</strong> Pick out the entity, event,
          state or relationship that stays useful after the first output ships.
        </li>
        <li>
          <strong>State population, time basis and grain.</strong> Finish the
          sentence &quot;one row per…, included when…, as of…&quot;, and name
          the uniqueness test that protects it.
        </li>
        <li>
          <strong>Search for existing definitions.</strong> Follow the{" "}
          <Link href="/learn/finding-models">discovery method</Link>, and reuse
          or extend what&apos;s there instead of creating a parallel definition.
          If the new concept really differs, name the difference and point to
          its neighbours in the description.
        </li>
        <li>
          <strong>Choose the boundary.</strong> Separate logic that has its own
          grain, tests, owner, reuse or reason to change.
        </li>
        <li>
          <strong>Design for consumers.</strong> Include the context people
          usually need without breaking the core grain. A wide mart is the
          better choice when it saves consumers routine joins.
        </li>
        <li>
          <strong>Keep scoped rules at the scope that owns them.</strong>{" "}
          Organisation-wide definitions go in shared models. Programme, audience
          and product rules go in their own folders or schemas, built on shared
          models.
        </li>
        <li>
          <strong>Handle uncertainty explicitly.</strong> Don&apos;t let missing
          evidence or not-applicable cases become false.
        </li>
        <li>
          <strong>Keep useful evidence.</strong> Retain enough to explain and
          check important results.
        </li>
        <li>
          <strong>Test what&apos;s most likely to break.</strong> Grain first,
          then whether joins keep the grain, then population boundaries and
          maintained lists. The{" "}
          <Link href="/learn/tests-and-docs">tests and documentation</Link>{" "}
          lesson sets out the order and shows how to turn each of these into
          checks.
        </li>
      </ol>

      <Quiz
        title="Model-design decisions"
        questions={[
          {
            prompt:
              "A dashboard needs current waiting counts by provider. What should be defined independently of that chart?",
            options: [
              "Its colours and sort order",
              "Open pathway, current snapshot and responsible provider",
              "The dashboard refresh button",
              "Only the final provider total",
            ],
            answer: 1,
            explain:
              "Those are durable domain concepts. The chart is one way of grouping and presenting them.",
          },
          {
            prompt:
              "A person-grain model needs the latest HbA1c. Why reference int_hba1c_latest rather than all observations?",
            options: [
              "Latest models always build faster",
              "It preserves one row per person and reuses the shared selection rule",
              "Reporting models cannot reference observation data",
              "The all model contains undocumented columns",
            ],
            answer: 1,
            explain:
              "The latest model has already picked one qualifying result per person. That protects the target grain and keeps the selection rule in one place.",
          },
          {
            prompt:
              "When is adding columns to an existing mart usually better than creating another narrow model?",
            options: [
              "Whenever the SQL is shorter than 100 lines",
              "When the columns preserve its grain and consumers commonly need them together",
              "Whenever the columns come from staging",
              "When no uniqueness test exists",
            ],
            answer: 1,
            explain:
              "Useful width saves consumers repeating the same joins. The model should still keep one clear core grain and reuse upstream definitions.",
          },
          {
            prompt:
              "You need the register as it stood on 31 March, so you add a snapshot_date of 31 March to today's register result. Is the model now point-in-time correct?",
            options: [
              "Yes, the reference date is now recorded on every row",
              "No, every time-dependent input must be evaluated as of the reference date, not just labelled with it",
              "Yes, provided the model was built during March",
              "No, point-in-time models require a snapshot table",
            ],
            answer: 1,
            explain:
              "A label doesn't recreate the historical population. Ages, diagnoses, resolutions and registrations all have to be evaluated at the reference date. That's the promise the pit_ family makes.",
          },
          {
            prompt:
              "A ticket asks for an asthma dashboard combining register membership, SABA prescribing and other measures. What should you create?",
            options: [
              "A published asthma_dashboard_base composed from reporting marts",
              "More columns in fct_person_asthma_register until it serves the dashboard",
              "An int_asthma_dashboard_data model queried directly by the dashboard",
              "A replacement fct_asthma_dashboard fact containing every measure",
            ],
            answer: 0,
            explain:
              "The register stays a reusable reporting fact. The dashboard gets a published model that composes the register, prescribing and other reporting marts at the grain the product needs. The *_dashboard_base family already follows this pattern in the project.",
          },
          {
            prompt:
              "A respiratory programme needs its own priority groups built on the asthma register. Where does that logic belong?",
            options: [
              "In fct_person_asthma_register, so every consumer benefits",
              "In the programme's own models, composing the shared register without altering it",
              "In staging, so it is applied as early as possible",
              "In each dashboard that mentions asthma",
            ],
            answer: 1,
            explain:
              "Programme rules and terminology carry programme-level authority. They should build on shared domain models, not make one programme's reading of the domain the shared meaning for everyone.",
          },
          {
            prompt:
              "An analysis needs everyone with an unresolved asthma diagnosis, treated or not. fct_person_asthma_register is close. What should you do?",
            options: [
              "Use the register anyway; the difference is small",
              "Add a flag to the register that switches off the treatment rule",
              "Look for an existing diagnosis population, and if there isn't one, build it from int_asthma_diagnoses_all with a name and description that say how it differs from the register",
              "Copy the register's SQL into a new model called asthma_patients and remove the treatment rule",
            ],
            answer: 2,
            explain:
              "It's a different population, so it needs its own home. But a near neighbour with a vague name leaves analysts with two counts they can't tell apart. Reuse what exists, and otherwise name the difference and point to the register in the description.",
          },
        ]}
      />
    </LessonShell>
  );
}
