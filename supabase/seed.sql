-- DE Launchpad starter curriculum. Safe to re-run: track and resource IDs are stable.
-- Rename legacy seeded tracks in place so existing attempts and completions keep their track IDs.
update public.tracks set slug = 'aws-cloud-de' where id = 'a0000000-0000-4000-8000-000000000001' and slug = 'aws-cloud';
update public.tracks set slug = 'sql-data-modeling' where id = 'a0000000-0000-4000-8000-000000000003' and slug = 'sql-scd';
update public.tracks set slug = 'pyspark-distributed' where id = 'a0000000-0000-4000-8000-000000000004' and slug = 'python-pyspark';
update public.tracks set slug = 'big-data-cicd' where id = 'a0000000-0000-4000-8000-000000000005' and slug = 'data-pipelines';
update public.tracks set slug = 'interview-prep-system-design' where id = 'a0000000-0000-4000-8000-000000000006' and slug = 'interview-prep';

insert into public.tracks (id, slug, title, description, overview, sort_order)
values
  ('a0000000-0000-4000-8000-000000000003', 'sql-data-modeling', 'SQL & Data Modeling', 'SQL foundations, analytics queries, dimensional modeling, and slowly changing dimensions.', 'SQL is the declarative language used to query and transform relational data. Data Engineering teams use it to build reliable warehouse models; Data Analytics teams use joins, CTEs, and windows to answer questions; Business Analytics teams rely on clearly defined facts, dimensions, and metrics for trustworthy decisions.', 1),
  ('a0000000-0000-4000-8000-000000000007', 'python-data-engineering', 'Python for Data Engineering', 'Python programming, APIs, files, testing, and maintainable ingestion and transformation jobs.', 'Python is a general-purpose language with a rich data ecosystem. Data Engineering uses it to ingest APIs and files, validate and transform data, and orchestrate reliable jobs; Data Analytics uses it for exploration and reusable analysis; Business Analytics benefits from automated, repeatable datasets and reports.', 2),
  ('a0000000-0000-4000-8000-000000000004', 'pyspark-distributed', 'PySpark & Distributed Computing', 'Spark architecture, DataFrames, joins, partitions, shuffles, optimization, and streaming.', 'PySpark is the Python interface to Apache Spark for distributed processing. Data Engineering uses it for large-scale batch and streaming transformations; Data Analytics uses Spark SQL and DataFrames to prepare and explore large datasets; Business Analytics consumes the curated, performant tables these jobs publish.', 3),
  ('a0000000-0000-4000-8000-000000000001', 'aws-cloud-de', 'AWS Cloud Data Engineering', 'AWS S3, Glue, EMR, Redshift, security, and production data pipelines.', 'AWS provides managed storage, integration, compute, and analytics services. Data Engineering teams combine S3, Glue, and EMR to ingest and transform data; Data Analytics queries curated data with Redshift and Spectrum; Business Analytics uses governed warehouse models for reports and decisions.', 4),
  ('a0000000-0000-4000-8000-000000000002', 'azure-cosmos-db', 'Azure Cloud & Cosmos DB', 'Azure Data Factory, ADLS, Synapse, Cosmos DB, partitioning, and integration patterns.', 'Azure combines orchestration, lake storage, analytical SQL, and globally distributed operational data. Data Engineering uses ADF and ADLS to move and organize data, Synapse to serve analytics, and Cosmos DB to capture application events; Data Analytics explores integrated lake and warehouse data; Business Analytics uses consistent Synapse models and operational signals.', 5),
  ('a0000000-0000-4000-8000-000000000008', 'databricks-delta-lake', 'Databricks & Delta Lake', 'Databricks, medallion architecture, Parquet, Delta transactions, schema evolution, and Z-Order.', 'Databricks provides a collaborative Spark lakehouse platform, while Delta Lake adds transactional table management over data files. Data Engineering uses Bronze, Silver, and Gold layers to build dependable pipelines; Data Analytics reads governed Delta tables; Business Analytics consumes quality-checked Gold datasets and consistent metrics.', 6),
  ('a0000000-0000-4000-8000-000000000005', 'big-data-cicd', 'Big Data Pipelines, Kafka, Airflow, dbt & CI/CD', 'Kafka streaming, Airflow orchestration, dbt transformations, CI/CD, data quality, and observability.', 'A data pipeline connects ingestion, transformation, validation, and delivery. Data Engineering uses Kafka for event streams, Airflow for orchestration, and dbt for warehouse transformations; Data Analytics benefits from tested and fresh models; Business Analytics receives dependable metrics with clear lineage and service-level expectations.', 7),
  ('a0000000-0000-4000-8000-000000000006', 'interview-prep-system-design', 'DE System Design & Interview Prep', 'Requirements discovery, batch and streaming architectures, data modeling, reliability, and interview practice.', 'Data Engineering system design applies architecture principles to move, store, process, and serve data reliably. Data Analytics uses the resulting models to answer questions; Business Analytics needs clear metric definitions and timely insights; interview practice develops the ability to explain requirements, tradeoffs, failure handling, and business impact.', 8)
on conflict (id) do update set
  slug = excluded.slug,
  title = excluded.title,
  description = excluded.description,
  overview = excluded.overview,
  sort_order = excluded.sort_order;

insert into public.resources (id, track_id, title, resource_type, content_markdown, external_url, sort_order)
select seed.id, tracks.id, seed.title, seed.resource_type::public.resource_type,
       seed.content_markdown, seed.external_url, seed.sort_order
from (values
  (
    'b0000000-0000-4000-8000-000000000001'::uuid,
    'python-pyspark',
    'PySpark: distributed data processing essentials',
    'note',
    $markdown$
## What is PySpark?

PySpark is the Python API for Apache Spark. Spark splits work across a cluster so large datasets can be processed in parallel. In day-to-day engineering, you will commonly work with **DataFrames**, Spark SQL, and batch jobs.

## A basic DataFrame workflow

1. Read data from a source such as Parquet, JSON, or a table.
2. Select and transform columns with DataFrame expressions.
3. Filter invalid rows and handle null values deliberately.
4. Write the result to a durable destination such as a partitioned Parquet dataset.

```python
from pyspark.sql import functions as F

clean = (events
    .filter(F.col("event_id").isNotNull())
    .withColumn("event_date", F.to_date("event_timestamp"))
    .groupBy("event_date")
    .agg(F.countDistinct("event_id").alias("event_count")))
```

## Practical reminders

- Prefer built-in Spark SQL functions over Python UDFs when possible; built-ins can be optimized by Spark.
- Avoid collecting a large DataFrame to the driver with `collect()`.
- Partition output by columns commonly used to filter reads, but avoid creating many tiny files.
- Inspect the execution plan with `explain()` when a transformation performs poorly.
$markdown$,
    null,
    1
  ),
  (
    'b0000000-0000-4000-8000-000000000002'::uuid,
    'sql-scd',
    'SCD Type 1 vs Type 2',
    'note',
    $markdown$
## Slowly Changing Dimensions

A slowly changing dimension (SCD) describes how a warehouse keeps dimension attributes when their values change.

| Pattern | What changes on update? | History retained? | Typical use |
| --- | --- | --- | --- |
| **Type 1** | Overwrite the existing attribute | No | Correcting a typo or keeping only the current value |
| **Type 2** | Close the old version and insert a new version | Yes | Reporting with the value that was true at a point in time |

## Type 1 example

A customer moved to a new city. Update the existing customer row. Future reports show the new city; past reports do not preserve the old one.

## Type 2 example

Keep a versioned row with fields such as `valid_from`, `valid_to`, and `is_current`. Expire the current row and insert a new row when a tracked attribute changes. A fact can then join to the dimension version that was valid when the event occurred.

**Interview check:** Type 1 is simpler and does not preserve attribute history. Type 2 preserves history by creating effective-dated versions.
$markdown$,
    null,
    1
  ),
  (
    'b0000000-0000-4000-8000-000000000003'::uuid,
    'azure-cosmos-db',
    'Cosmos DB fundamentals',
    'note',
    $markdown$
## Cosmos DB at a glance

Azure Cosmos DB is a globally distributed, multi-model database service. For the NoSQL API, data is organized into **accounts**, **databases**, **containers**, and **items**.

### Partitioning

A partition key groups related items and distributes data. Choose a key with many distinct values and an access pattern that keeps common reads targeted. A poor or heavily skewed key can create a hot partition.

### Request units

Request Units (RUs) are the normalized measure of database operations. Point reads that include an item ID and partition key are typically more efficient than broad cross-partition queries. Monitor RU consumption and provision or autoscale throughput for the workload.

### Design checklist

- Start with the queries the application needs to run.
- Select a partition key that distributes writes and supports those reads.
- Include an appropriate time-to-live (TTL) policy for expiring data, when useful.
- Use consistency settings that match the application’s latency and correctness needs.
$markdown$,
    null,
    1
  ),
  (
    'b0000000-0000-4000-8000-000000000004'::uuid,
    'aws-cloud',
    'AWS data engineering foundations',
    'note',
    $markdown$
## Cloud building blocks

Data engineering workloads commonly combine object storage, compute, identity, and monitoring. In AWS, S3 is often used for durable object storage, while managed compute and analytics services process or query the data.

### Design principles

- Keep raw source data separate from curated outputs.
- Use least-privilege IAM roles for workloads and users.
- Organize storage by dataset and, where helpful, partition by date or another common filter.
- Add monitoring and retries around ingestion jobs; make writes safe to retry where possible.
- Protect sensitive data with appropriate encryption and access controls.
$markdown$,
    null,
    1
  ),
  (
    'b0000000-0000-4000-8000-000000000005'::uuid,
    'data-pipelines',
    'Pipeline reliability checklist',
    'note',
    $markdown$
## A dependable pipeline

A data pipeline moves data from a source to a useful destination through repeatable steps.

1. **Ingest** the source data and record when the load ran.
2. **Validate** schema, row counts, nulls, and key constraints.
3. **Transform** with deterministic, reviewable logic.
4. **Publish** atomically or with a clear way to identify complete output.
5. **Observe** freshness, failures, retries, and data quality.

Design jobs to be idempotent where possible: rerunning the same input should not create duplicate or inconsistent output.
$markdown$,
    null,
    1
  ),
  (
    'b0000000-0000-4000-8000-000000000006'::uuid,
    'python-pyspark',
    'PySpark learning video search',
    'youtube',
    null,
    'https://www.youtube.com/results?search_query=Apache+Spark+PySpark+DataFrame+tutorial',
    2
  ),
  (
    'b0000000-0000-4000-8000-000000000007'::uuid,
    'azure-cosmos-db',
    'Cosmos DB learning video search',
    'youtube',
    null,
    'https://www.youtube.com/results?search_query=Azure+Cosmos+DB+partition+key+tutorial',
    2
  ),
  (
    'b0000000-0000-4000-8000-000000000008'::uuid,
    'sql-scd',
    'SQL and slowly changing dimensions video search',
    'youtube',
    null,
    'https://www.youtube.com/results?search_query=SQL+slowly+changing+dimension+type+2+tutorial',
    2
  ),
  (
    'b0000000-0000-4000-8000-000000000009'::uuid,
    'interview-prep',
    'Data engineering interview Q&A starter set',
    'interview_qa',
    $markdown$
Question: What is the difference between SCD Type 1 and Type 2?

Answer: Type 1 overwrites the existing dimension value and does not preserve history. Type 2 expires the current version and inserts a new effective-dated row, so reports can reproduce historical values.

Question: Why does a distributed Spark job need a good partition strategy?

Answer: Partitions define how work and data are distributed. A balanced strategy enables parallelism; skew or too few partitions can leave some tasks overloaded while other workers are idle. Choose partitions based on the workload and data size, and verify with the execution plan and runtime metrics.

Question: What is a data pipeline’s idempotency, and why is it useful?

Answer: An idempotent pipeline can safely process the same input more than once without producing duplicate or incorrect results. It makes retries and recovery after failures much safer.
$markdown$,
    null,
    1
  ),
  (
    'b0000000-0000-4000-8000-000000000010'::uuid,
    'aws-cloud',
    'Cloud platforms for data engineering',
    'note',
    $markdown$
## Choose managed services by workload

Cloud platforms provide durable storage, managed compute, orchestration, and analytical warehouses. A sound design keeps storage and compute responsibilities clear and uses managed services where they reduce operational work.

### AWS

- **Amazon S3** stores durable object data and is commonly used for raw and curated data lake zones.
- **AWS Glue** provides serverless data integration, cataloging, and Spark-based ETL.
- **Amazon EMR** runs managed big-data frameworks such as Spark when cluster-level control is useful.
- **Amazon Redshift** provides a cloud data warehouse for analytical SQL.

### Azure

- **Azure Data Factory (ADF)** coordinates data movement and pipeline execution.
- **Azure Data Lake Storage (ADLS)** provides hierarchical object storage for analytics.
- **Azure Synapse Analytics** combines analytical SQL and data integration capabilities.
- **Azure Cosmos DB** serves globally distributed operational workloads with partition-aware access.

### Google Cloud

- **BigQuery** is a serverless analytical warehouse for large-scale SQL queries.

When comparing services, start with the workload, latency, data volume, security boundaries, and operating model rather than choosing a tool by name alone.
$markdown$,
    null,
    2
  ),
  (
    'b0000000-0000-4000-8000-000000000011'::uuid,
    'sql-scd',
    'SQL query patterns and dimensional modeling',
    'note',
    $markdown$
## CTEs and window functions

A common table expression (CTE) names an intermediate query so complex transformations are easier to read and test.

```sql
with daily_orders as (
  select customer_id, order_date, sum(amount) as daily_amount
  from orders
  group by customer_id, order_date
)
select customer_id, order_date, daily_amount,
       sum(daily_amount) over (
         partition by customer_id order by order_date
       ) as running_total
from daily_orders;
```

Window functions calculate across related rows without collapsing them into one row per group. Common examples include `row_number`, `lag`, moving averages, and running totals.

## Star and Snowflake schemas

A **star schema** connects a central fact table to denormalized dimensions. A **snowflake schema** normalizes dimension attributes into related tables. Choose based on query simplicity, storage, governance, and how dimensions are maintained.

## Slowly changing dimensions

- **SCD Type 1** overwrites a value when history is not needed.
- **SCD Type 2** keeps effective-dated versions using fields such as `valid_from`, `valid_to`, and `is_current`.

Use the business reporting requirements to decide whether history must be preserved.
$markdown$,
    null,
    2
  ),
  (
    'b0000000-0000-4000-8000-000000000012'::uuid,
    'python-pyspark',
    'PySpark execution and performance fundamentals',
    'note',
    $markdown$
## RDDs and DataFrames

An **RDD** is Spark's lower-level distributed collection abstraction. A **DataFrame** represents records in named columns and lets Spark optimize a declarative query plan. Prefer DataFrames and built-in SQL functions for most structured workloads; use RDDs when lower-level control is genuinely needed.

## Joins, partitions, and shuffles

- A **broadcast join** sends a small lookup table to each executor to avoid shuffling the large side of a join.
- **Partitioning** controls how data is split across tasks and can improve parallelism when balanced.
- A **shuffle** redistributes records between executors, often for joins, aggregations, or repartitioning. Shuffles move data across the network and can dominate job time.
- Inspect skew, task duration, partition sizes, and the query plan before changing partition counts.

Avoid collecting large distributed results to the driver. Use built-in expressions rather than Python UDFs when possible.
$markdown$,
    null,
    2
  ),
  (
    'b0000000-0000-4000-8000-000000000013'::uuid,
    'python-pyspark',
    'Parquet and Delta Lake storage',
    'note',
    $markdown$
## Parquet

Parquet is a columnar file format. Column pruning and compression make it useful for analytical reads that select a subset of columns. Partition by commonly filtered fields only when doing so creates useful, appropriately sized files.

## Delta Lake

Delta Lake adds a transaction log and table-management features on top of data files. It supports reliable commits, schema controls, and table history, helping data teams manage concurrent writes and recoverable pipelines.

Choose file sizes and partition layouts based on access patterns. Too many tiny files create metadata and scheduling overhead; overly large files can reduce parallel read performance.
$markdown$,
    null,
    3
  ),
  (
    'b0000000-0000-4000-8000-000000000014'::uuid,
    'data-pipelines',
    'Apache Kafka and Spark Structured Streaming',
    'note',
    $markdown$
## Event streaming with Kafka

Apache Kafka stores ordered records in partitioned topics. Producers publish events, and consumer groups divide partition work among consumers. Partition keys affect ordering and parallelism; design schemas and retention around the use case.

## Spark Structured Streaming

Spark Structured Streaming expresses continuous processing with DataFrame-style transformations. A typical pipeline reads events, validates and enriches them, applies event-time windows where needed, and writes to a durable sink.

Plan for late-arriving events, checkpoint state, replay behavior, and idempotent writes. Monitor lag and end-to-end freshness, not only whether a job process is running.
$markdown$,
    null,
    2
  ),
  (
    'b0000000-0000-4000-8000-000000000015'::uuid,
    'data-pipelines',
    'Airflow, dbt, and CI/CD orchestration',
    'note',
    $markdown$
## Apache Airflow

Airflow models scheduled workflows as directed acyclic graphs (DAGs). Keep tasks focused, declare dependencies explicitly, make retries safe, and send useful alerts for failures and freshness delays.

## dbt (Data Build Tool)

dbt organizes warehouse transformations as version-controlled SQL models. Use sources, tests, documentation, and dependency graphs to make transformations reviewable and repeatable.

## CI/CD for data pipelines

Continuous integration can lint code, run unit and data tests, and validate configuration before merge. Continuous delivery promotes reviewed changes through environments with controlled credentials and observable deployment steps. Keep secrets outside source code and make rollback or rerun behavior clear.
$markdown$,
    null,
    3
  ),
  (
    'b0000000-0000-4000-8000-000000000016'::uuid,
    'data-pipelines',
    'Data quality, Great Expectations, and catalogs',
    'note',
    $markdown$
## Data quality checks

Great Expectations helps define and run explicit expectations about datasets, such as required columns, accepted value ranges, uniqueness, and nullability. Run checks at meaningful pipeline boundaries and make failures visible to owners.

## Data catalogs

A data catalog helps teams discover datasets and understand ownership, descriptions, lineage, and sensitivity. Keep metadata close to the data workflow and define who is responsible for keeping it current.

Quality is more than a successful job status. Monitor completeness, validity, consistency, freshness, and unexpected volume changes; route alerts to someone who can act.
$markdown$,
    null,
    4
  ),
  (
    'b0000000-0000-4000-8000-000000000017'::uuid,
    'interview-prep',
    'End-to-end data system design',
    'note',
    $markdown$
## A repeatable design approach

Start by clarifying users, source systems, data volume, freshness, retention, privacy, and recovery requirements. Then sketch the flow from ingestion through storage, processing, serving, and observability.

Discuss tradeoffs rather than naming tools without context:

1. Select batch, streaming, or a hybrid based on latency and complexity needs.
2. Define schema evolution, deduplication, late data, and replay behavior.
3. Choose partitioning and storage formats around query patterns and scale.
4. Establish data quality checks, lineage, access controls, and ownership.
5. Plan retries, idempotency, backfills, monitoring, and cost controls.

For **end-to-end system design and interview prep**, communicate assumptions first, draw the simplest viable architecture, and then explain how it changes as scale or reliability requirements increase.
$markdown$,
    null,
    2
  )
) as seed(id, slug, title, resource_type, content_markdown, external_url, sort_order)
join public.tracks on tracks.slug = case seed.slug
  when 'aws-cloud' then 'aws-cloud-de'
  when 'sql-scd' then 'sql-data-modeling'
  when 'python-pyspark' then 'pyspark-distributed'
  when 'data-pipelines' then 'big-data-cicd'
  when 'interview-prep' then 'interview-prep-system-design'
  else seed.slug
end
on conflict (id) do update set
  track_id = excluded.track_id,
  title = excluded.title,
  resource_type = excluded.resource_type,
  content_markdown = excluded.content_markdown,
  external_url = excluded.external_url,
  sort_order = excluded.sort_order;

with modules(track_slug, id_seed_slug, module_number, module_title, video_title, video_url, note_markdown, interview_markdown) as (
  values
  ('sql-data-modeling', 'sql-scd', 1, 'Relational SQL Foundations', 'Intuitive SQL For Data Analytics - Tutorial', 'https://www.youtube.com/watch?v=mXW7JHJM34k',
   $note$
## Relational data and SELECT

Tables represent entities as rows and attributes as columns. Start every analysis by defining the grain (what one row means), primary key, null behavior, and source freshness. SQL is declarative: describe the result and let the database choose a plan.

```sql
select order_id, customer_id, amount
from orders
where order_date >= date '2026-01-01'
  and status = 'paid';
```

Use `CASE` for business rules, `COALESCE` for explicit null defaults, and `CAST` for type-safe comparisons. Join tables on documented keys; use `LEFT JOIN` when unmatched source rows must remain visible. In real ingestion, first check key uniqueness and row counts before publishing a model.
$note$,
   $qa$Question: What should you establish before writing a metric query?

Answer: Establish the grain, source, join keys, time window, and null semantics. Otherwise joins or duplicate rows can silently change the metric.

Question: When does LEFT JOIN differ from INNER JOIN?

Answer: LEFT JOIN retains every left-side row and returns nulls for missing right-side matches. INNER JOIN returns only matching pairs.
$qa$),
  ('sql-data-modeling', 'sql-scd', 2, 'Aggregations and Window Functions', 'SQL Window Function | RANK, DENSE_RANK, LEAD/LAG', 'https://www.youtube.com/watch?v=Ww71knvhQ-s',
   $note$
## Grouped and row-preserving calculations

`GROUP BY` collapses rows; window functions calculate across a related set while keeping detail. `WHERE` filters input rows before grouping and `HAVING` filters aggregate groups afterward. Common functions include `SUM`, `COUNT`, `AVG`, `ROW_NUMBER`, `RANK`, `LAG`, and `LEAD`.

```sql
select customer_id, order_date, amount,
       sum(amount) over (
         partition by customer_id order by order_date
         rows between unbounded preceding and current row
       ) as lifetime_amount,
       lag(order_date) over (partition by customer_id order by order_date) as prior_order
from orders;
```

Use a deterministic tie-breaker in `ORDER BY`; `ROW_NUMBER` is useful for deduplication, while `RANK` preserves ties. This pattern supports daily cohorts, running revenue, and latest-event analysis.
$note$,
   $qa$Question: Why use a window function instead of GROUP BY for a running total?

Answer: A window keeps each source row while calculating over its ordered partition. GROUP BY would collapse the rows into one row per group.

Question: How do ROW_NUMBER and RANK differ when values tie?

Answer: ROW_NUMBER assigns unique consecutive positions; RANK gives tied rows the same rank and leaves a gap after the tie.
$qa$),
  ('sql-data-modeling', 'sql-scd', 3, 'CTEs, Deduplication, and Incremental Queries', 'Window Functions in SQL Masterclass', 'https://www.youtube.com/watch?v=Wh9yXS9sgio',
   $note$
## Readable, repeatable transformations

A common table expression names a query step. Use `WITH` to separate filtering, deduplication, and aggregation; use `EXISTS` for existence checks and explicit date bounds for incremental loads.

```sql
with ranked as (
  select *, row_number() over (
    partition by source_id order by updated_at desc, ingested_at desc
  ) as row_num
  from staging_events
)
select source_id, event_type, updated_at
from ranked
where row_num = 1;
```

Deduplicate with a stable ordering, not an arbitrary `DISTINCT`. For incremental models, persist a reliable watermark and include a lookback window for late-arriving records. Test that rerunning the same interval does not double-count.
$note$,
   $qa$Question: Why is a stable ORDER BY important in deduplication?

Answer: It makes the chosen winning record deterministic when multiple source rows share a key. Include a tie-breaker such as ingestion time or source version.

Question: What problem can a watermark lookback solve?

Answer: It lets an incremental job reconsider recent records that arrived late or were corrected after the first load.
$qa$),
  ('sql-data-modeling', 'sql-scd', 4, 'Dimensional Modeling and SCD', 'Master Advanced SQL: CASE, CTE, Subqueries & Windows', 'https://www.youtube.com/watch?v=cC9HFEqKivY',
   $note$
## Facts, dimensions, and history

Define a fact table at one clear grain (for example one order line) and connect it to dimensions such as customer, product, and date. A star schema is denormalized for simpler analytics; snowflaking normalizes dimension attributes. Surrogate keys decouple warehouse identity from changing source keys.

SCD Type 1 overwrites an attribute. Type 2 expires the current version and inserts a new row with `valid_from`, `valid_to`, and `is_current`.

```sql
update dim_customer set valid_to = current_date, is_current = false
where customer_key = :key and is_current = true;
-- Insert the new version with a new surrogate key and is_current = true.
```

In production, perform both Type 2 steps transactionally and protect against duplicate current rows.
$note$,
   $qa$Question: What does grain mean in a fact table?

Answer: Grain states exactly what one fact row represents. Measures and joins should be designed at that level to avoid accidental double counting.

Question: When is SCD Type 2 preferable to Type 1?

Answer: Use Type 2 when reports must reproduce the dimension value that was true at a prior point in time.
$qa$),
  ('sql-data-modeling', 'sql-scd', 5, 'Query Plans, Quality, and Analytics Delivery', 'SQL Window Functions | PARTITION BY, ROW_NUMBER, RANK', 'https://www.youtube.com/watch?v=rIcB4zMYMas',
   $note$
## Tune and validate before serving

Use `EXPLAIN` (and the engine’s analyze option) to inspect scans, joins, estimates, and expensive sorts. Index selective lookup and join columns where the database supports it; warehouses may instead use distribution, clustering, or partition pruning. Avoid `SELECT *` in stable models.

```sql
-- Validate uniqueness and referential coverage before publishing.
select customer_id, count(*) as rows_per_customer
from dim_customer
where is_current
group by customer_id
having count(*) > 1;
```

Add tests for unique keys, non-null fields, accepted values, and relationship integrity. Document metric definitions and timezone conventions so the same business question yields the same answer across dashboards.
$note$,
   $qa$Question: Which signals in a query plan commonly reveal a performance issue?

Answer: Unexpected full scans, large shuffles or sorts, poor row estimates, and joins that multiply rows are useful clues to investigate.

Question: Name two checks for a publishable dimension.

Answer: Check that the business key is unique for current rows and that required attributes and referenced keys satisfy their quality rules.
$qa$),

  ('python-data-engineering', 'python-data-engineering', 1, 'Python Essentials for Data Jobs', 'How to Learn Python for Data Engineers Fast', 'https://www.youtube.com/watch?v=GRo-HX_Ova8',
   $note$
## Types, collections, and safe transformations

Python is used for ingestion glue, validation, APIs, and job control. Core types include `int`, `float`, `str`, `bool`, `None`, `list`, `tuple`, `dict`, and `set`. Prefer dictionaries for named records and immutable tuples for fixed values.

```python
orders = [{"id": "o-1", "amount": "12.50"}, {"id": "o-2", "amount": "8.00"}]
clean = [
    {"id": row["id"], "amount": float(row["amount"])}
    for row in orders
    if row.get("id") and row.get("amount") is not None
]
```

Use `decimal.Decimal` for exact currency arithmetic, explicit encodings for text, and UTC-aware timestamps. Keep raw input separate from normalized output so a validation failure is diagnosable.
$note$,
   $qa$Question: Why should financial amounts avoid binary float arithmetic?

Answer: Binary floating point cannot represent many decimal fractions exactly. Decimal arithmetic preserves base-10 values for money and reconciliations.

Question: When is a set useful in a data task?

Answer: A set provides efficient membership checks and uniqueness, such as detecting previously processed source IDs.
$qa$),
  ('python-data-engineering', 'python-data-engineering', 2, 'Functions, Iterators, and Error Handling', 'Python Full Course For Data Engineers', 'https://www.youtube.com/watch?v=ZvU7lupoXQE',
   $note$
## Reusable and testable code

Write small functions with type hints and explicit inputs/outputs. Iterators and generators stream records without loading a whole file into memory. Catch expected exceptions at boundaries, add context, and re-raise unexpected failures.

```python
from collections.abc import Iterator

def valid_rows(rows: Iterator[dict[str, str]]) -> Iterator[dict[str, str]]:
    for row in rows:
        if row.get("event_id") and row.get("event_time"):
            yield row
```

Use `with` for files and database sessions so resources close after errors. Avoid mutable default arguments; use `None` and create the collection inside the function. Unit-test edge cases such as empty input, malformed values, and duplicate keys.
$note$,
   $qa$Question: Why use a generator for a large input file?

Answer: It yields one record at a time and bounds memory use instead of materializing the full dataset.

Question: What is the benefit of a context manager?

Answer: It guarantees cleanup, such as closing a file or releasing a database connection, when the block exits normally or with an exception.
$qa$),
  ('python-data-engineering', 'python-data-engineering', 3, 'Files, JSON, APIs, and Pagination', 'SQL Databases with Pandas and Python', 'https://www.youtube.com/watch?v=DiQ5Hni6oRI',
   $note$
## Ingest sources without losing context

Use `csv.DictReader`, `json.load`, or streaming parsers for files. For HTTP APIs set a timeout, check status, validate the response schema, and paginate until the API indicates completion.

```python
import requests

def get_page(url: str, token: str, cursor: str | None) -> dict:
    response = requests.get(
        url, headers={"Authorization": f"Bearer {token}"},
        params={"cursor": cursor}, timeout=(3, 20),
    )
    response.raise_for_status()
    return response.json()
```

Store a source identifier, extraction timestamp, and page/cursor checkpoint. Retry transient timeouts with bounded exponential backoff; do not retry permanent validation or authorization failures forever.
$note$,
   $qa$Question: Why is a timeout required for an API request in a pipeline?

Answer: Without a timeout a hung request can occupy a worker indefinitely and block downstream tasks.

Question: What should be persisted to resume paginated ingestion safely?

Answer: Persist the source cursor or page token together with a run checkpoint and extraction metadata, and commit progress only after records are durable.
$qa$),
  ('python-data-engineering', 'python-data-engineering', 4, 'Database Loads and Idempotent ETL', 'Complete Pandas Tutorial - Basics to Advanced', 'https://www.youtube.com/watch?v=sWCigkLzGdY',
   $note$
## Transform, validate, and load

Separate extraction, pure transformations, and persistence. Use parameterized SQL rather than string concatenation. A transaction makes related writes atomic; a unique source key or merge/upsert makes reruns safe.

```python
def normalize(record: dict) -> dict:
    return {
        "order_id": str(record["order_id"]).strip(),
        "amount": round(float(record["amount"]), 2),
        "currency": record.get("currency", "USD").upper(),
    }
```

Validate required fields and ranges before writing. Load to a staging table, compare counts and rejected rows, then publish in a transaction. Pandas is convenient for bounded data; choose a distributed engine when the data exceeds local memory.
$note$,
   $qa$Question: What makes an ETL load idempotent?

Answer: Repeating the same input produces the same target state, commonly through deterministic keys, merge/upsert logic, and a recorded source window.

Question: Why stage a batch before publishing it?

Answer: Staging allows validation and reconciliation before consumers can see a partial or incorrect target update.
$qa$),
  ('python-data-engineering', 'python-data-engineering', 5, 'Testing, Logging, and Production Jobs', 'Python for Data Engineering - Full Course', 'https://www.youtube.com/watch?v=jx-aMVib7_o',
   $note$
## Make jobs observable and maintainable

Use the standard `logging` module with structured fields such as run ID, source, row counts, and duration. Keep credentials in environment-backed secret stores. Add unit tests for transformations and integration tests for database or API boundaries.

```python
import logging
logger = logging.getLogger(__name__)

def publish(rows: list[dict], run_id: str) -> None:
    logger.info("publishing batch", extra={"run_id": run_id, "rows": len(rows)})
```

Pin dependencies, expose a command-line entry point, and make retries bounded. An orchestrator should pass explicit dates and run IDs so reruns and backfills are reproducible.
$note$,
   $qa$Question: What information is useful in a pipeline log?

Answer: A run identifier, source and destination, counts, duration, and clear error context help operators diagnose and reconcile a run.

Question: What should a unit test cover in an ETL codebase?

Answer: Pure transformations and edge cases such as missing fields, invalid values, duplicates, empty input, and timezone boundaries.
$qa$),

  ('pyspark-distributed', 'python-pyspark', 1, 'Spark Architecture and DataFrame Basics', 'Spark APIs Explained in PySpark: RDD, DataFrame, SQL', 'https://www.youtube.com/watch?v=EKeJxU6etmo',
   $note$
## Driver, executors, and lazy plans

The driver builds a logical plan and schedules tasks; executors process partitions. RDDs expose lower-level distributed collections, while DataFrames provide named columns and optimizer-visible expressions. Transformations are lazy; actions such as `count()` and `write` execute the plan.

```python
from pyspark.sql import SparkSession
spark = SparkSession.builder.appName("daily-orders").getOrCreate()
orders = spark.read.option("header", True).csv("s3://lake/raw/orders/")
orders.printSchema()
```

Prefer DataFrames for structured data. Avoid collecting large results to the driver; inspect schemas and execution plans early. The number and size of partitions affect parallelism and task overhead.
$note$,
   $qa$Question: What triggers execution of a lazy Spark transformation?

Answer: An action such as count, collect, show, or a write requests a result and causes Spark to execute the plan.

Question: What is the usual difference between an RDD and a DataFrame?

Answer: An RDD is a lower-level distributed collection; a DataFrame has named columns and a query plan Spark can optimize.
$qa$),
  ('pyspark-distributed', 'python-pyspark', 2, 'DataFrame Expressions and Schemas', 'Spark Basics: Partitions', 'https://www.youtube.com/watch?v=hvF7tY2-L3U',
   $note$
## Transform data with Spark SQL functions

Use `select`, `filter`, `withColumn`, `groupBy`, and `agg` with built-in expressions. Explicit schemas avoid unreliable inference and support predictable null and type handling.

```python
from pyspark.sql import functions as F
clean = (orders
    .withColumn("amount", F.col("amount").cast("decimal(12,2)"))
    .filter(F.col("order_id").isNotNull())
    .groupBy(F.to_date("order_ts").alias("order_date"))
    .agg(F.sum("amount").alias("revenue")))
```

Use `when/otherwise`, `coalesce`, `to_timestamp`, and `regexp_replace` for common cleanup. Keep transformations declarative; Python UDFs limit optimizer visibility and introduce serialization overhead.
$note$,
   $qa$Question: Why define a schema for an ingestion job?

Answer: An explicit schema makes types and nullability predictable, catches source drift, and avoids costly or incorrect inference.

Question: Why prefer Spark SQL functions to a Python UDF?

Answer: Built-in expressions are understood by Catalyst and can be optimized and executed without Python serialization for every row.
$qa$),
  ('pyspark-distributed', 'python-pyspark', 3, 'Joins, Broadcasts, and Skew', 'Spark Basics: Shuffling', 'https://www.youtube.com/watch?v=ffHboqNoW_A',
   $note$
## Choose joins by data size and distribution

A join on a key may shuffle both sides. If a lookup is small enough for executor memory, a broadcast join can avoid moving the large fact side.

```python
from pyspark.sql.functions import broadcast
enriched = events.join(broadcast(country_lookup), "country_code", "left")
```

Check key uniqueness before joining or row counts can multiply. Skewed keys create straggler tasks; inspect partition sizes and consider salting only after measuring. Use `explain("formatted")` to confirm the physical plan uses the expected join.
$note$,
   $qa$Question: When is a broadcast join appropriate?

Answer: When one side is small enough to fit safely in executor memory; broadcasting it can avoid shuffling the large side.

Question: What symptom suggests key skew?

Answer: A small number of tasks take much longer or process far more records than the rest, often because a few keys dominate.
$qa$),
  ('pyspark-distributed', 'python-pyspark', 4, 'Partitioning and Shuffle Optimization', 'Shuffle Partition Spark Optimization: 10x Faster!', 'https://www.youtube.com/watch?v=q1LtBU_ca20',
   $note$
## Control data movement

A shuffle redistributes records for joins, aggregations, and repartitioning. `repartition(n, key)` triggers a shuffle and can balance output; `coalesce(n)` usually reduces partitions with less movement.

```python
balanced = enriched.repartition(200, "event_date")
balanced.write.partitionBy("event_date").mode("append").parquet("s3://lake/curated/events/")
```

Avoid tiny partitions and excessive partition columns. Adaptive Query Execution can coalesce shuffle partitions and handle some skew automatically. Tune from Spark UI task, spill, and shuffle metrics rather than guessing.
$note$,
   $qa$Question: How does repartition differ from coalesce?

Answer: Repartition generally reshuffles data to a target distribution; coalesce commonly reduces partition count while minimizing movement.

Question: Why can too many tiny files hurt a lake?

Answer: They increase listing, metadata, scheduling, and open-file overhead and can slow both planning and reads.
$qa$),
  ('pyspark-distributed', 'python-pyspark', 5, 'Streaming, Checkpoints, and Storage', 'Understand and Optimize Shuffle in Spark', 'https://www.youtube.com/watch?v=PHVFDgk3lok',
   $note$
## Reliable batch and streaming outputs

Parquet stores columns efficiently; Delta adds a transaction log, schema controls, and recoverable commits. Structured Streaming uses DataFrame operations over incremental input and checkpoints progress and state.

```python
stream = (spark.readStream.format("kafka")
    .option("subscribe", "orders").load())
query = (stream.writeStream.format("delta")
    .option("checkpointLocation", "s3://lake/checkpoints/orders")
    .start("s3://lake/silver/orders"))
```

Use stable checkpoints, event-time watermarks for bounded late data, and idempotent sinks. Monitor input lag, state size, and end-to-end freshness as well as job health.
$note$,
   $qa$Question: What does a streaming checkpoint preserve?

Answer: It records query progress and state needed to recover consistently after a restart.

Question: Why use a watermark?

Answer: A watermark bounds how long the engine retains event-time state while allowing a defined amount of late-arriving data.
$qa$),

  ('aws-cloud-de', 'aws-cloud', 1, 'S3 Data Lake Foundations', 'AWS Glue Full Course For Beginners', 'https://www.youtube.com/watch?v=Pigx0gReuT4',
   $note$
## Objects, prefixes, and security

Amazon S3 stores objects in buckets; folder-like paths are prefixes. Organize raw, cleaned, and curated zones by source and date, for example `raw/orders/ingest_date=2026-12-01/`. Enable encryption, block public access, and use workload-specific IAM roles.

```python
import boto3
s3 = boto3.client("s3")
s3.put_object(
    Bucket="de-lake", Key="raw/orders/batch-001.json",
    Body=b'{"order_id":"o-1"}', ServerSideEncryption="AES256",
)
```

Use lifecycle policies for retention and keep manifests or run metadata for reproducibility. Avoid high-cardinality directory partitions that create tiny objects.
$note$,
   $qa$Question: Why should S3 data zones separate raw from curated data?

Answer: The raw zone preserves source evidence for replay; curated zones contain validated, documented outputs for consumers.

Question: What is a safe default for an S3 data bucket?

Answer: Block public access, encrypt data, and grant least-privilege access through workload roles rather than shared keys.
$qa$),
  ('aws-cloud-de', 'aws-cloud', 2, 'Glue Catalog and ETL Jobs', 'AWS Glue Tutorial: Data Catalog and ETL', 'https://www.youtube.com/watch?v=weWeaM5-EHc',
   $note$
## Catalog metadata and transformations

Glue Data Catalog stores database, table, schema, and location metadata. Crawlers can infer schemas, but production pipelines should review schema evolution explicitly. Glue ETL runs Spark-based transformations and can use bookmarks to track processed input.

```python
from awsglue.context import GlueContext
from pyspark.context import SparkContext
glue = GlueContext(SparkContext.getOrCreate())
source = glue.create_dynamic_frame.from_catalog(
    database="raw", table_name="orders"
)
clean = source.drop_fields(["debug_payload"])
```

Validate record counts and rejected rows before writing. Keep job parameters, catalog permissions, and bookmark reset procedures versioned with the pipeline.
$note$,
   $qa$Question: What does the Glue Data Catalog provide?

Answer: Shared metadata about databases, tables, schemas, and storage locations so jobs and query services can discover datasets.

Question: What should be checked before enabling a Glue bookmark?

Answer: Confirm the source has stable incremental identifiers and define how retries, corrections, and deliberate backfills reset or advance bookmark state.
$qa$),
  ('aws-cloud-de', 'aws-cloud', 3, 'EMR and Managed Spark', 'Incremental S3 to Redshift with AWS Glue', 'https://www.youtube.com/watch?v=RGSKeK9xow0',
   $note$
## Cluster compute and job execution

EMR provisions managed clusters for Spark and related big-data frameworks. Choose instance types and cluster lifetime from workload shape; transient clusters reduce idle cost for scheduled batches, while long-lived clusters suit continuous workloads.

```bash
spark-submit \
  --deploy-mode cluster \
  --conf spark.sql.shuffle.partitions=200 \
  s3://de-artifacts/jobs/transform_orders.py \
  --run-date 2026-12-01
```

Store artifacts and logs durably, use instance profiles for access, and set autoscaling boundaries. Diagnose slow stages with Spark UI before increasing cluster size; skew or excessive shuffle may be the real cause.
$note$,
   $qa$Question: When is a transient EMR cluster useful?

Answer: For bounded jobs that can create a cluster, process data, persist outputs, and terminate, avoiding idle compute between runs.

Question: What should you inspect before scaling an EMR cluster?

Answer: Spark stages, executor utilization, spill, shuffle volume, and data skew to determine whether compute size is actually the bottleneck.
$qa$),
  ('aws-cloud-de', 'aws-cloud', 4, 'Redshift Warehouse Loading and Modeling', 'End-to-End AWS ETL Pipeline: Redshift, Glue, EMR', 'https://www.youtube.com/watch?v=7xWS_b9XkGU',
   $note$
## Load and serve warehouse data

Redshift is a columnar analytics warehouse. Load files in parallel from S3 with `COPY` and a narrowly scoped IAM role. Model facts and dimensions at a documented grain; choose distribution and sort strategies from join and filter patterns.

```sql
copy staging.orders
from 's3://de-lake/curated/orders/'
iam_role 'arn:aws:iam::123456789012:role/redshift-copy'
format as parquet;
```

Validate staging counts before transactional promotion. Use workload management and query plans to control concurrency and scan cost. Redshift Spectrum can query compatible external data when a separate load is not appropriate.
$note$,
   $qa$Question: Why load a Redshift staging table before final models?

Answer: Staging supports schema and count validation before a controlled merge or promotion makes data available to consumers.

Question: What should guide Redshift sort and distribution choices?

Answer: Common filters, join keys, table sizes, and observed query plans rather than a fixed rule for every table.
$qa$),
  ('aws-cloud-de', 'aws-cloud', 5, 'Secure, Observable AWS Pipelines', 'Build a Data Warehouse using Glue, S3 and Redshift', 'https://www.youtube.com/watch?v=ww2dhCYqJNI',
   $note$
## Production architecture

A practical flow is source/API → S3 raw → Glue/EMR transform → curated Parquet → Redshift load → analytics models. Use Step Functions, EventBridge, or an orchestrator for dependencies; make each stage replayable and idempotent.

```text
S3 event -> validate schema -> transform -> quality gate -> COPY -> publish
```

Use CloudWatch metrics and alarms for failures, duration, freshness, and rejected records. Separate IAM roles by stage, parameterize environments, cap retries, and budget for storage requests, cluster time, and warehouse concurrency.
$note$,
   $qa$Question: What makes an AWS pipeline safe to replay?

Answer: Immutable raw inputs, deterministic transformations, idempotent writes, and checkpoints or batch identifiers that prevent duplicate publication.

Question: Which pipeline signals should page an operator?

Answer: Failed runs, stale data, abnormal row counts, repeated retries, and quality failures that affect consumers.
$qa$),

  ('azure-cosmos-db', 'azure-cosmos-db', 1, 'Azure Data Factory Foundations', 'Azure Data Engineer Full Course For Beginners', 'https://www.youtube.com/watch?v=bSx3DbJNQk4',
   $note$
## Pipelines, linked services, and datasets

ADF orchestrates movement and transformation. A linked service describes a connection, a dataset identifies data, and activities perform work. Parameterize paths and dates rather than copying pipelines for each table.

```json
{
  "name": "CopyOrders",
  "type": "Copy",
  "source": { "type": "DelimitedTextSource" },
  "sink": { "type": "ParquetSink" }
}
```

Use managed identity where possible, configure retries and timeouts, and capture run IDs. Incremental patterns commonly use a watermark query, copy changed rows, then advance the watermark only after a successful durable write.
$note$,
   $qa$Question: What is the role of a linked service in ADF?

Answer: It defines the connection information and authentication used to reach a data store or compute service.

Question: When should an incremental watermark advance?

Answer: Only after the corresponding data has been durably written and validated, so a failed run can safely retry the same range.
$qa$),
  ('azure-cosmos-db', 'azure-cosmos-db', 2, 'ADLS Gen2 Storage and Access', 'Azure Data Factory Full Course 2026', 'https://www.youtube.com/watch?v=ina9fS79Fhc',
   $note$
## Lake zones and hierarchical paths

ADLS Gen2 combines object storage with hierarchical namespace features. Separate raw, standardized, and curated zones; use paths such as `curated/events/year=2026/month=12/day=16/` when pruning reads benefits the workload.

```text
abfss://curated@datalake.dfs.core.windows.net/events/event_date=2026-12-16/
```

Grant access with managed identities, Azure RBAC, and filesystem ACLs. Avoid secrets in pipeline JSON. Choose file formats such as Parquet for analytics, and monitor small-file growth and lifecycle retention.
$note$,
   $qa$Question: What does hierarchical namespace add to ADLS Gen2?

Answer: Directory semantics and fine-grained filesystem operations and ACLs useful for analytics workloads and access management.

Question: Why partition ADLS data by date?

Answer: If queries commonly filter on date, partition pruning can reduce scanned data; the layout must still avoid an excessive number of tiny files.
$qa$),
  ('azure-cosmos-db', 'azure-cosmos-db', 3, 'Synapse Analytics and Lake Queries', 'Azure Cosmos DB: Partition Keys and Request Units', 'https://www.youtube.com/watch?v=HK96wtOb-os',
   $note$
## Serverless and dedicated SQL

Synapse serverless SQL queries files in a lake; dedicated SQL pools use provisioned distributed compute and storage. `OPENROWSET` can inspect external files, while `COPY INTO` supports parallel loading into warehouse tables.

```sql
select top 100 order_id, amount
from openrowset(
  bulk 'https://datalake.dfs.core.windows.net/curated/orders/*.parquet',
  format = 'PARQUET'
) as orders
where order_date >= '2026-12-01';
```

Use external data sources and managed identity for credentials. Define table distribution from join patterns, test query costs, and promote stable business models rather than exposing raw landing files as metrics.
$note$,
   $qa$Question: When is Synapse serverless SQL a good fit?

Answer: For ad hoc or intermittent lake queries where paying for provisioned dedicated compute continuously is unnecessary.

Question: What does a dedicated SQL pool add?

Answer: Provisioned distributed compute and warehouse tables suited to predictable, repeated analytical workloads.
$qa$),
  ('azure-cosmos-db', 'azure-cosmos-db', 4, 'Cosmos DB Partitioning and RU Design', 'Azure Synapse Analytics Full Course 2026', 'https://www.youtube.com/watch?v=nwiolNE0Jj0',
   $note$
## Model for the request path

Cosmos DB organizes accounts, databases, containers, and items. A partition key determines data distribution and query routing; choose a high-cardinality key aligned with access patterns. Request Units (RUs) quantify operation cost.

```python
from azure.cosmos import CosmosClient
container = CosmosClient(endpoint, credential=key).get_database_client("app").get_container_client("events")
item = container.read_item(item="evt-42", partition_key="tenant-7")
```

Point reads provide item ID and partition key and are usually cheaper than broad cross-partition queries. Monitor RU consumption, hot partitions, consistency, TTL, and autoscale behavior.
$note$,
   $qa$Question: Why should a point read include the partition key?

Answer: It routes directly to the owning logical partition and avoids an expensive cross-partition search.

Question: What is a hot partition?

Answer: A partition receiving disproportionate traffic or data because a key is skewed or poorly aligned with workload access.
$qa$),
  ('azure-cosmos-db', 'azure-cosmos-db', 5, 'Azure Data Integration and Analytics Design', 'Load Cosmos DB Data into Azure Synapse Analytics', 'https://www.youtube.com/watch?v=0UgRtV8BEcA',
   $note$
## Combine operational and analytical systems

Use ADF to orchestrate source extraction and lake loading, ADLS for durable zones, and Synapse for analytical models. Cosmos DB serves operational application reads and writes; analytical consumers should use change feed or controlled exports rather than overload transactional queries.

```text
Cosmos DB change feed -> ADF/stream processing -> ADLS Bronze
                     -> quality + transform -> Synapse Gold -> BI
```

Secure each hop with managed identities, define retention and replay, and reconcile source-to-target counts. Separate operational latency objectives from analytics refresh targets.
$note$,
   $qa$Question: Why keep analytical scans away from operational Cosmos DB queries?

Answer: Large analytical scans can consume throughput and interfere with latency-sensitive application requests.

Question: What should an end-to-end Azure data design include?

Answer: ADF orchestration, secure ADLS storage, Synapse serving, Cosmos-aware extraction, quality checks, replay, and monitoring.
$qa$),

  ('databricks-delta-lake', 'databricks-delta-lake', 1, 'Databricks and Lakehouse Foundations', 'Databricks Tutorial: Azure Databricks Masterclass', 'https://www.youtube.com/watch?v=7pee6_Sq3VY',
   $note$
## Workspace, Spark, and Delta

Databricks provides managed Spark compute, notebooks, jobs, and governance. Delta Lake stores Parquet data files plus a transaction log, enabling atomic table commits. Keep notebooks modular and move production logic into reviewed jobs or packages.

```python
events = spark.read.format("json").load("/Volumes/raw/events/")
events.write.format("delta").mode("append").saveAsTable("bronze.events")
```

Use Unity Catalog to govern catalogs, schemas, tables, volumes, and permissions. Separate development and production catalogs, parameterize paths, and avoid embedding credentials in notebooks.
$note$,
   $qa$Question: What does the Delta transaction log provide?

Answer: It records table commits and file actions, enabling atomic versions and consistent readers and writers.

Question: Why use a governed catalog rather than raw paths everywhere?

Answer: A catalog provides discoverability, consistent permissions, lineage, and named table access across teams.
$qa$),
  ('databricks-delta-lake', 'databricks-delta-lake', 2, 'Bronze, Silver, and Gold Medallion Layers', 'Medallion Architecture: Bronze, Silver and Gold', 'https://www.youtube.com/watch?v=29FJvrulEAM',
   $note$
## Layer data by quality and purpose

Bronze preserves source-shaped data and ingestion metadata; Silver standardizes, deduplicates, and validates; Gold represents business-ready aggregates and dimensions. Each layer should have ownership, schema, retention, and quality expectations.

```python
bronze = spark.read.table("bronze.orders")
silver = bronze.filter("order_id is not null").dropDuplicates(["order_id"])
silver.write.format("delta").mode("overwrite").saveAsTable("silver.orders")
```

Prefer incremental `MERGE` for changed records instead of rewriting a large table. Preserve source identifiers and ingestion timestamps so bad downstream data can be traced and replayed.
$note$,
   $qa$Question: What belongs in Bronze versus Silver?

Answer: Bronze retains source evidence; Silver applies standardization, type handling, deduplication, and quality checks.

Question: What is a typical Gold table?

Answer: A stable, business-oriented model or aggregate designed for analytics and reporting consumers.
$qa$),
  ('databricks-delta-lake', 'databricks-delta-lake', 3, 'Delta Transactions, MERGE, and Time Travel', 'Advanced Delta Lake: Time Travel, MERGE, OPTIMIZE', 'https://www.youtube.com/watch?v=gKWgyFEhuYg',
   $note$
## Transactional updates and schema

Delta `MERGE` supports upserts and deletes using a matching key. Time travel reads a prior committed version for debugging or reproducible analysis; it is not a substitute for an independent backup or retention plan.

```sql
merge into silver.customers as target
using staging.customers as source
on target.customer_id = source.customer_id
when matched then update set *
when not matched then insert *;

select * from silver.customers version as of 12;
```

Review schema evolution explicitly; permissive automatic evolution can hide producer mistakes. Use `DESCRIBE HISTORY` to inspect commits and VACUUM only after retention and recovery requirements are understood.
$note$,
   $qa$Question: What is the purpose of Delta MERGE?

Answer: It applies matched updates/deletes and unmatched inserts atomically based on a join condition.

Question: Why should time travel not be treated as a backup?

Answer: Historical files can be removed by retention and vacuum policies; durable recovery also requires an explicit backup and retention design.
$qa$),
  ('databricks-delta-lake', 'databricks-delta-lake', 4, 'Parquet Layout, OPTIMIZE, and Z-Order', 'OPTIMIZE, ZORDER AND VACUUM in Delta Lake', 'https://www.youtube.com/watch?v=Rp4mGAw_wzQ',
   $note$
## Reduce file and scan overhead

Parquet is columnar; partition pruning skips directories, while data skipping uses file statistics. `OPTIMIZE` compacts small files. `ZORDER BY` co-locates values for selected columns so filtered queries may scan fewer files.

```sql
optimize silver.events
zorder by (customer_id, event_date);
```

Choose Z-Order columns from frequent selective predicates, not every column. Avoid high-cardinality partition directories and repeated compaction of cold data. Measure bytes scanned and file counts before and after each change.
$note$,
   $qa$Question: What does OPTIMIZE primarily address?

Answer: It compacts small data files into more appropriately sized files to improve read efficiency and reduce metadata overhead.

Question: When can Z-Order help?

Answer: When queries filter selectively on chosen columns and co-locating those values improves data skipping.
$qa$),
  ('databricks-delta-lake', 'databricks-delta-lake', 5, 'Streaming Tables, Jobs, and Governance', 'Databricks Finance Data Engineering Project', 'https://www.youtube.com/watch?v=aEGan35iBbE',
   $note$
## Operate a lakehouse pipeline

Structured Streaming can append to Delta with a checkpoint; Workflows schedule and monitor jobs; Unity Catalog governs access and lineage. Define service principals, cluster policies, job parameters, and alert ownership.

```python
(events.writeStream.format("delta")
    .option("checkpointLocation", "/checkpoints/silver-events")
    .outputMode("append")
    .toTable("silver.events"))
```

Set expectations for freshness, volume, schema, and late data. Promote tested code through environments and use least privilege. A rollback should identify the table version and replay procedure.
$note$,
   $qa$Question: Why must a streaming query use a stable checkpoint path?

Answer: The checkpoint stores offsets and state needed to resume the same query without losing or duplicating progress.

Question: What should a lakehouse deployment promote between environments?

Answer: Versioned code and configuration with environment-specific identities, reviewed permissions, tests, and an observable rollback plan.
$qa$),

  ('big-data-cicd', 'data-pipelines', 1, 'Kafka Topics, Partitions, and Consumers', 'Learn Kafka in 10 Minutes', 'https://www.youtube.com/watch?v=Ydts27Qa8H0',
   $note$
## Durable event streams

Kafka topics are partitioned ordered logs. Producers publish keyed records; consumer groups divide partitions among consumers and track offsets. A key gives ordering within a partition, not globally across a topic.

```python
producer.send("orders", key=order_id.encode(), value=payload_bytes)
# Commit the consumer offset only after the output is durable.
```

Choose partition count for expected throughput and consumer parallelism. Define schema compatibility, retention, replay, and dead-letter handling. Monitor lag and rebalance behavior.
$note$,
   $qa$Question: What ordering guarantee does Kafka provide?

Answer: Records are ordered within a partition. A key can route related records to the same partition.

Question: When should a consumer commit an offset?

Answer: After its output is durably processed, or with a coordinated transaction, so a restart does not skip uncommitted work.
$qa$),
  ('big-data-cicd', 'data-pipelines', 2, 'Airflow DAGs and Scheduling', 'Learn Apache Airflow in 10 Minutes', 'https://www.youtube.com/watch?v=5peQThvQmQk',
   $note$
## Model dependencies, not long scripts

An Airflow DAG is a directed acyclic graph of tasks. Keep tasks idempotent and bounded; use retries for transient errors, pools for constrained systems, and explicit data intervals rather than wall-clock assumptions.

```python
from airflow.decorators import dag, task
from pendulum import datetime

@dag(schedule="@daily", start_date=datetime(2026, 1, 1), catchup=False)
def orders_daily():
    @task(retries=2)
    def extract() -> str:
        return "staged/2026-12-16"
    extract()
```

Use XCom only for small metadata, not large datasets. Store secrets in a connection or secrets backend and alert on missed freshness targets.
$note$,
   $qa$Question: What should an Airflow task return through XCom?

Answer: Small coordination metadata such as a path or run identifier, not a large dataset that belongs in durable storage.

Question: Why use a data interval rather than `now()` in a scheduled task?

Answer: It makes retries and backfills refer to the same logical window and keeps results reproducible.
$qa$),
  ('big-data-cicd', 'data-pipelines', 3, 'dbt Models, Tests, and Incremental Builds', 'dbt: The Ultimate Guide with CI/CD', 'https://www.youtube.com/watch?v=B8uwFmVt4sU',
   $note$
## Version-controlled warehouse transforms

dbt models are SQL `select` statements compiled into views or tables. `ref()` creates dependency edges; `source()` documents upstream data. Add schema tests for `not_null`, `unique`, accepted values, and relationships.

```sql
{{ config(materialized='incremental', unique_key='order_id') }}
select order_id, customer_id, updated_at
from {{ source('raw', 'orders') }}
{% if is_incremental() %}
where updated_at > (select max(updated_at) from {{ this }})
{% endif %}
```

Use a lookback for late updates, document models, and review compiled SQL. Run changed-model tests in CI and publish docs from the same commit.
$note$,
   $qa$Question: What does dbt ref() provide?

Answer: It references another model and records a dependency so dbt can build the DAG in the correct order.

Question: What is essential for an incremental model to avoid duplicate rows?

Answer: A stable unique key and merge/upsert strategy, plus a clear watermark and late-arrival policy.
$qa$),
  ('big-data-cicd', 'data-pipelines', 4, 'CI/CD, Data Quality, and Secrets', 'CI CD Full Course For Data Engineers with Azure DevOps', 'https://www.youtube.com/watch?v=6BmFM9e1Lk0',
   $note$
## Test before deployment

CI can lint code, run unit tests, compile dbt, validate schemas, and execute representative data-quality checks. CD promotes a reviewed artifact and environment configuration through controlled stages.

```yaml
steps:
  - run: python -m pytest
  - run: dbt deps
  - run: dbt compile --target ci
```

Great Expectations or equivalent checks can enforce nullability, ranges, uniqueness, and freshness at boundaries. Keep credentials in secret stores, use short-lived identities, and never print tokens in logs.
$note$,
   $qa$Question: What is the difference between CI and CD in a data project?

Answer: CI validates proposed changes; CD promotes reviewed, tested artifacts into controlled environments.

Question: Where should production credentials live?

Answer: In a managed secrets system or workload identity, not source control, pipeline logs, or plaintext configuration.
$qa$),
  ('big-data-cicd', 'data-pipelines', 5, 'End-to-End Batch and Streaming Pipelines', 'Walmart Data Engineering Project: Airflow, dbt, Databricks', 'https://www.youtube.com/watch?v=ZEE-jNAthB0',
   $note$
## Connect ingestion through serving

Batch pipelines process bounded windows; streaming pipelines continuously process events. Design replay, deduplication, schema evolution, late data, checkpoints, and sink idempotency before choosing tools.

```text
Kafka -> validated Bronze -> deduplicated Silver -> dbt Gold -> BI
                         Airflow schedules backfills and quality gates
```

Measure freshness, throughput, lag, failure rate, and cost. Define data ownership, service-level objectives, and an incident path. A job marked successful is not proof that its output is complete or useful.
$note$,
   $qa$Question: How do you prevent duplicate business events after a retry?

Answer: Use a stable event identifier, deduplicate deterministically, and make the sink write idempotent or transactional.

Question: What is a useful freshness SLO?

Answer: A measurable limit from source event or batch arrival to availability in the consumer-facing model, with an owner and alert.
$qa$),

  ('interview-prep-system-design', 'interview-prep', 1, 'Clarifying Requirements and Data SLAs', 'Data Engineering System Design Made Easy', 'https://www.youtube.com/watch?v=t1E4qAVMdqw',
   $note$
## Start with the problem, not a tool list

Clarify producers, consumers, event volume, peak rate, freshness, retention, correctness, privacy, and recovery targets. Estimate scale with explicit assumptions and distinguish hard requirements from preferences.

```text
requirements -> ingestion -> storage -> processing -> serving -> observability
```

Define the grain and ownership of each dataset. Ask what happens during late data, duplicate delivery, schema changes, and a regional outage. These answers determine batch versus streaming and the operational design.
$note$,
   $qa$Question: What should be clarified before proposing a data architecture?

Answer: Producers, consumers, volume and growth, latency, retention, correctness, security, budget, and recovery requirements.

Question: Why state assumptions aloud?

Answer: Assumptions make the design reviewable and reveal which tradeoffs change if workload facts differ.
$qa$),
  ('interview-prep-system-design', 'interview-prep', 2, 'Batch Architecture and Data Modeling', 'Real Interview Q&A for Senior Data Engineer: System Design', 'https://www.youtube.com/watch?v=jaK440ZRS28',
   $note$
## Design a daily analytics pipeline

For batch data, explain extraction boundaries, immutable raw retention, transformation stages, dimensional or domain models, and consumer delivery. Include a control table with source window, run ID, counts, and status.

```sql
select date_trunc('day', event_ts) as event_date,
       customer_id, count(*) as event_count
from silver.events
group by 1, 2;
```

Discuss idempotent reruns, backfills, late corrections, schema contracts, and data tests. Estimate storage and compute, then identify the simplest architecture that meets freshness.
$note$,
   $qa$Question: Why preserve immutable raw data in a batch design?

Answer: It provides evidence for audits and allows transformations to be replayed after logic or schema fixes.

Question: What information belongs in a run-control record?

Answer: Run ID, input interval, status, timestamps, row counts, and failure context for reconciliation and safe recovery.
$qa$),
  ('interview-prep-system-design', 'interview-prep', 3, 'Streaming Architecture and Event Semantics', 'How to NOT Fail a Data Engineer System Design Interview', 'https://www.youtube.com/watch?v=WQBc2mY9Jng',
   $note$
## Reason about events and delivery

Sketch producers, broker topics, partitions, consumers, stateful processing, and sinks. Explain event time versus processing time, ordering boundaries, duplicate delivery, replay, watermarks, and checkpointing.

```text
producer -> keyed topic -> consumer group -> dedupe/state -> idempotent sink
```

Choose partition keys from ordering and throughput needs. At-least-once delivery plus deterministic deduplication is often more practical than claiming end-to-end exactly-once without transaction boundaries.
$note$,
   $qa$Question: What is the difference between event time and processing time?

Answer: Event time is when the source says an event occurred; processing time is when the system handled it. Late arrivals make the distinction important.

Question: How do you handle at-least-once delivery safely?

Answer: Use stable event IDs, idempotent output operations, and deterministic deduplication with an explicit retention horizon.
$qa$),
  ('interview-prep-system-design', 'interview-prep', 4, 'Reliability, Quality, and Failure Recovery', 'System Design for Data Engineers in 45 Minutes', 'https://www.youtube.com/watch?v=pVVPWNGESk0',
   $note$
## Design for observable recovery

Identify failure points at source, transport, compute, and sink. Define retries, dead-letter paths, checkpoints, replay boundaries, and backfill procedures. Track freshness, completeness, validity, volume, and distribution changes.

```text
quality gate fails -> quarantine batch -> alert owner -> fix -> replay same run_id
```

Avoid retry storms and partial publication. State how schema changes are rolled out compatibly, how sensitive data is protected, and which SLO breach pages an operator.
$note$,
   $qa$Question: What is the difference between retry and backfill?

Answer: Retry repeats a failed attempt for its original input; backfill deliberately reprocesses a historical interval or dataset.

Question: What should a data quality alert include?

Answer: Dataset, affected interval, failed expectation, observed value, owner, and a link or run ID for investigation.
$qa$),
  ('interview-prep-system-design', 'interview-prep', 5, 'Tradeoffs, Communication, and Mock Design', 'How I Mastered System Design Interviews', 'https://www.youtube.com/watch?v=r58Cf_kc_bY',
   $note$
## Communicate a defensible design

Present the simplest architecture first, then evolve it for scale, latency, and reliability. Compare alternatives with explicit consequences: operational burden, cost, recovery, consistency, and consumer experience.

```text
requirement -> decision -> tradeoff -> failure mode -> mitigation
```

Close with monitoring, ownership, security, deployment, and open questions. Use a concise STAR story for project examples, quantify impact where possible, and distinguish what you measured from what you assumed.
$note$,
   $qa$Question: How should you explain why you chose one technology over another?

Answer: Tie the choice to stated requirements, compare realistic alternatives, and explain operational, cost, reliability, and latency consequences.

Question: What makes a project story credible in an interview?

Answer: A clear situation, your specific actions, measurable results, and honest separation of personal contribution from team outcomes.
$qa$)
), seeded_resources as (
  select md5(modules.id_seed_slug || '-module-' || modules.module_number::text)::uuid as id,
         tracks.id as track_id,
         'Module ' || modules.module_number || ': ' || modules.module_title as title,
         'note'::public.resource_type as resource_type,
         modules.note_markdown as content_markdown,
         null::text as external_url,
         100 as sort_order,
         modules.module_number
  from modules join public.tracks on tracks.slug = modules.track_slug
  union all
  select md5(modules.track_slug || '-module-' || modules.module_number::text || '-video')::uuid,
         tracks.id, modules.video_title, 'youtube'::public.resource_type,
         null::text, modules.video_url, 200, modules.module_number
  from modules join public.tracks on tracks.slug = modules.track_slug
  union all
  select md5(modules.track_slug || '-module-' || modules.module_number::text || '-interview')::uuid,
         tracks.id, 'Module ' || modules.module_number || ': Interview Prep Q&A',
         'interview_qa'::public.resource_type, modules.interview_markdown, null::text, 300, modules.module_number
  from modules join public.tracks on tracks.slug = modules.track_slug
)
insert into public.resources (id, track_id, title, resource_type, content_markdown, external_url, sort_order, module_number)
select id, track_id, title, resource_type, content_markdown, external_url, sort_order, module_number
from seeded_resources
on conflict (id) do update set
  track_id = excluded.track_id,
  title = excluded.title,
  resource_type = excluded.resource_type,
  content_markdown = excluded.content_markdown,
  external_url = excluded.external_url,
  sort_order = excluded.sort_order,
  module_number = excluded.module_number;

-- Legacy starter question rows below intentionally match only the legacy slugs. The active
-- eight-track question bank is seeded after them with stable IDs for the renamed tracks.
insert into public.track_questions (id, track_id, question, options, correct_index, explanation, sort_order)
select (
         substr(md5(tracks.slug || '-quiz-' || questions.sort_order::text), 1, 8) || '-' ||
         substr(md5(tracks.slug || '-quiz-' || questions.sort_order::text), 9, 4) || '-' ||
         substr(md5(tracks.slug || '-quiz-' || questions.sort_order::text), 13, 4) || '-' ||
         substr(md5(tracks.slug || '-quiz-' || questions.sort_order::text), 17, 4) || '-' ||
         substr(md5(tracks.slug || '-quiz-' || questions.sort_order::text), 21, 12)
       )::uuid,
       tracks.id, questions.question, questions.options, questions.correct_index,
       questions.explanation, questions.sort_order
from public.tracks
join (values
  ('sql-scd', 1, 'What is the main benefit of a common table expression (CTE)?', jsonb_build_array('It names an intermediate query for readability', 'It permanently stores a table', 'It encrypts query results', 'It sorts every table automatically'), 0, 'A CTE gives a query a readable, named intermediate result.'),
  ('sql-scd', 2, 'Which window function assigns a sequential number within a partition?', jsonb_build_array('SUM', 'ROW_NUMBER', 'COUNT', 'COALESCE'), 1, 'ROW_NUMBER assigns an ordered number within each partition.'),
  ('sql-scd', 3, 'What is at the center of a typical star schema?', jsonb_build_array('A fact table', 'A staging file', 'A database index', 'A catalog entry'), 0, 'A star schema connects a central fact table to dimension tables.'),
  ('sql-scd', 4, 'What does a snowflake schema typically do to dimensions?', jsonb_build_array('Duplicates every fact row', 'Normalizes them into related tables', 'Removes all keys', 'Stores them only as JSON'), 1, 'Snowflake schemas normalize dimension attributes into related tables.'),
  ('sql-scd', 5, 'How does SCD Type 1 handle an attribute change?', jsonb_build_array('It overwrites the current value', 'It adds a versioned historical row', 'It deletes the whole dimension', 'It stores the value in a fact table'), 0, 'Type 1 overwrites the existing value and does not retain prior history.'),
  ('sql-scd', 6, 'How does SCD Type 2 preserve history?', jsonb_build_array('By overwriting the row in place', 'By creating a new effective-dated version', 'By dropping old facts', 'By sorting the dimension'), 1, 'Type 2 closes the old version and creates a new version.'),
  ('sql-scd', 7, 'Which fields are commonly used to identify an active SCD Type 2 row?', jsonb_build_array('file_size and checksum', 'created_by and updated_by', 'valid_from, valid_to, and is_current', 'query_text and duration'), 2, 'Effective dates and a current-row indicator make versions explicit.'),
  ('sql-scd', 8, 'Which clause filters rows before grouping?', jsonb_build_array('WHERE', 'HAVING', 'ORDER BY', 'LIMIT'), 0, 'WHERE filters input rows before GROUP BY is evaluated.'),
  ('sql-scd', 9, 'What is a key property of a window aggregate?', jsonb_build_array('It always removes duplicate rows', 'It changes the table schema', 'It computes across related rows while retaining row detail', 'It only works on strings'), 2, 'Window functions calculate across related rows without collapsing them.'),
  ('sql-scd', 10, 'What should guide the choice between Type 1 and Type 2?', jsonb_build_array('The dashboard color palette', 'Whether historical values must be reportable', 'The number of SQL keywords', 'The file extension'), 1, 'Choose based on whether reporting needs the historical attribute value.'),

  ('aws-cloud', 1, 'Which AWS service is commonly used for durable object storage?', jsonb_build_array('Amazon S3', 'Amazon Redshift', 'AWS IAM', 'Amazon CloudWatch'), 0, 'S3 is durable object storage often used for data lake zones.'),
  ('aws-cloud', 2, 'Which service supports serverless data integration and cataloging?', jsonb_build_array('Amazon EC2', 'AWS Glue', 'Amazon Route 53', 'AWS IAM'), 1, 'AWS Glue provides data integration, cataloging, and Spark ETL capabilities.'),
  ('aws-cloud', 3, 'Which AWS service runs managed big-data frameworks such as Spark?', jsonb_build_array('Amazon CloudFront', 'Amazon SQS', 'Amazon EMR', 'AWS Lambda'), 2, 'EMR runs managed big-data frameworks including Spark.'),
  ('aws-cloud', 4, 'Which AWS service is a cloud data warehouse for analytical SQL?', jsonb_build_array('Amazon S3', 'Amazon SNS', 'AWS Glue', 'Amazon Redshift'), 3, 'Redshift is a cloud data warehouse for analytical SQL.'),
  ('aws-cloud', 5, 'What is the purpose of least-privilege IAM access?', jsonb_build_array('Give each workload only the permissions it needs', 'Share root credentials across jobs', 'Disable audit logs', 'Make every bucket public'), 0, 'Least privilege limits the impact of mistakes and compromised credentials.'),
  ('aws-cloud', 6, 'Why separate raw and curated data zones?', jsonb_build_array('To prevent all data validation', 'To preserve source data and publish trusted outputs', 'To remove lineage', 'To avoid encryption'), 1, 'Separate zones preserve source data while distinguishing validated outputs.'),
  ('aws-cloud', 7, 'What is a common analytical storage format for column pruning?', jsonb_build_array('PNG', 'XML', 'Parquet', 'Executable'), 2, 'Parquet is columnar and supports efficient analytical reads.'),
  ('aws-cloud', 8, 'What should determine a data lake partition strategy?', jsonb_build_array('Common filters and file sizes', 'The longest table name', 'The number of IAM users', 'The dashboard font'), 0, 'Partitioning should reflect access patterns without creating too many small files.'),
  ('aws-cloud', 9, 'What makes a pipeline safe to retry?', jsonb_build_array('A manual-only runbook', 'Idempotent writes and explicit checkpoints', 'A larger logo', 'Disabling failure alerts'), 1, 'Idempotency prevents reruns from duplicating or corrupting output.'),
  ('aws-cloud', 10, 'What should operational monitoring include?', jsonb_build_array('Only whether a process is running', 'Only cloud spend', 'Freshness, failures, retries, and data quality', 'Only the last SQL statement'), 2, 'Monitoring should expose whether data is timely and correct, not just whether a job is alive.'),

  ('azure-cosmos-db', 1, 'Which Azure service coordinates data movement and pipeline execution?', jsonb_build_array('Azure Data Factory', 'Azure Cosmos DB', 'Azure DNS', 'Azure Monitor'), 0, 'ADF orchestrates data movement and pipeline execution.'),
  ('azure-cosmos-db', 2, 'Which service provides hierarchical object storage for analytics?', jsonb_build_array('Azure Functions', 'ADLS', 'Cosmos DB', 'Entra ID'), 1, 'ADLS provides data lake storage for analytical workloads.'),
  ('azure-cosmos-db', 3, 'Which Azure service combines analytical SQL and data integration capabilities?', jsonb_build_array('Azure Key Vault', 'Azure App Service', 'Azure Synapse Analytics', 'Azure DNS'), 2, 'Synapse provides analytical SQL and data integration capabilities.'),
  ('azure-cosmos-db', 4, 'What is Cosmos DB primarily designed to provide?', jsonb_build_array('A local spreadsheet', 'A batch scheduler', 'A columnar file format', 'A globally distributed operational database'), 3, 'Cosmos DB supports globally distributed operational data workloads.'),
  ('azure-cosmos-db', 5, 'What is a primary role of a Cosmos DB partition key?', jsonb_build_array('Distribute data and route queries', 'Encrypt all application code', 'Schedule Airflow tasks', 'Compile SQL'), 0, 'Partition keys distribute items and influence query routing and scale.'),
  ('azure-cosmos-db', 6, 'What does a Request Unit (RU) represent?', jsonb_build_array('A geographic region', 'A normalized measure of database operation cost', 'A backup file', 'A SQL schema'), 1, 'RUs provide a normalized measure of operation cost.'),
  ('azure-cosmos-db', 7, 'What can a low-cardinality or skewed partition key cause?', jsonb_build_array('Automatic query correctness', 'Smaller backups', 'A hot partition', 'More SQL indexes'), 2, 'Skewed access can overload one partition and create a hot partition.'),
  ('azure-cosmos-db', 8, 'How should a consistency level be selected?', jsonb_build_array('By matching latency and correctness needs', 'By always choosing the strongest', 'By choosing randomly', 'By matching the container name'), 0, 'Consistency should meet application correctness requirements without ignoring latency.'),
  ('azure-cosmos-db', 9, 'What inputs make a point read targeted in Cosmos DB?', jsonb_build_array('Only a database name', 'Item ID and partition key', 'A wildcard query', 'A dashboard URL'), 1, 'An item ID and partition key identify a targeted point read.'),
  ('azure-cosmos-db', 10, 'When is a time-to-live (TTL) policy useful?', jsonb_build_array('To rename a partition', 'To change a request unit', 'To expire data after a defined period', 'To create a SQL view'), 2, 'TTL automatically expires data when retention requirements call for it.'),

  ('python-pyspark', 1, 'What is an RDD in Spark?', jsonb_build_array('A lower-level distributed collection', 'A cloud warehouse', 'A SQL index', 'A streaming topic'), 0, 'RDDs are Spark distributed collections with lower-level control.'),
  ('python-pyspark', 2, 'Why are DataFrames preferred for many structured workloads?', jsonb_build_array('They run only on one machine', 'Spark can optimize their declarative query plan', 'They remove all nulls automatically', 'They guarantee no shuffle'), 1, 'DataFrames expose a declarative plan that Spark can optimize.'),
  ('python-pyspark', 3, 'When can a broadcast join help?', jsonb_build_array('When both tables are too large for memory', 'When no join key exists', 'When one side is small enough to send to executors', 'When the output must be sorted'), 2, 'Broadcasting a small side can avoid shuffling the large side.'),
  ('python-pyspark', 4, 'What is a Spark shuffle?', jsonb_build_array('A Python import', 'A driver log', 'A file compression format', 'Redistribution of data between executors'), 3, 'Shuffles move data across the cluster for operations such as joins and aggregations.'),
  ('python-pyspark', 5, 'What do Spark partitions primarily control?', jsonb_build_array('How work and data are divided across tasks', 'The syntax of Python', 'The cloud account owner', 'The notebook theme'), 0, 'Partitions define task parallelism and how data is distributed.'),
  ('python-pyspark', 6, 'Why avoid collecting a large DataFrame to the driver?', jsonb_build_array('It disables Parquet', 'It can exceed driver memory', 'It removes the schema', 'It changes the partition key'), 1, 'Large collect operations move all rows to driver memory and can exhaust it.'),
  ('python-pyspark', 7, 'Which transformation is generally easier for Spark to optimize?', jsonb_build_array('A Python loop over collected rows', 'A network call in each task', 'A built-in Spark SQL expression', 'A driver-side list conversion'), 2, 'Built-in expressions are visible to Spark optimization and avoid Python UDF overhead.'),
  ('python-pyspark', 8, 'What does explain() help inspect?', jsonb_build_array('The query execution plan', 'The cloud invoice only', 'The Python package license', 'The file owner'), 0, 'The execution plan helps diagnose joins, scans, and data movement.'),
  ('python-pyspark', 9, 'Why use Parquet for analytical data?', jsonb_build_array('It stores only images', 'It is columnar and supports column pruning', 'It cannot be compressed', 'It is a scheduler'), 1, 'Columnar layout can reduce the data read for analytical queries.'),
  ('python-pyspark', 10, 'What does Delta Lake add to data files?', jsonb_build_array('A new programming language', 'A queue consumer', 'A transaction log and table management features', 'A dashboard server'), 2, 'Delta Lake adds a transaction log and table-management capabilities.'),

  ('data-pipelines', 1, 'What is a Kafka topic?', jsonb_build_array('A named stream of records', 'A SQL dimension', 'A batch cluster', 'A data catalog owner'), 0, 'Kafka topics are named logs of ordered records split into partitions.'),
  ('data-pipelines', 2, 'What can a Kafka partition key influence?', jsonb_build_array('The chart color', 'Record ordering and parallelism', 'The SQL dialect', 'The Airflow user password'), 1, 'Partition keys influence ordering and how records are distributed.'),
  ('data-pipelines', 3, 'What is a Spark Structured Streaming checkpoint for?', jsonb_build_array('Storing dashboard images', 'Renaming a topic', 'Recovering streaming progress and state', 'Compiling dbt models'), 2, 'Checkpoints help recover streaming progress and state after failures.'),
  ('data-pipelines', 4, 'How does Airflow represent a workflow?', jsonb_build_array('As a DAG of tasks and dependencies', 'As a single SQL index', 'As a Parquet row group', 'As a Cosmos DB item'), 0, 'Airflow workflows are DAGs whose tasks have explicit dependencies.'),
  ('data-pipelines', 5, 'What is dbt mainly used for?', jsonb_build_array('Provisioning network routers', 'Version-controlled SQL transformations and tests', 'Streaming Kafka records', 'Managing cloud identities'), 1, 'dbt organizes warehouse transformations as version-controlled SQL models.'),
  ('data-pipelines', 6, 'What should CI validate for a data pipeline?', jsonb_build_array('Only the homepage title', 'Only the number of files', 'Code quality, tests, and configuration', 'Only the cloud region'), 2, 'CI can lint code, run tests, and validate configuration before merge.'),
  ('data-pipelines', 7, 'Why design ingestion to be idempotent?', jsonb_build_array('To make safe retries without duplicate output', 'To disable monitoring', 'To remove source metadata', 'To guarantee zero latency'), 0, 'Idempotency makes retries and recovery safer.'),
  ('data-pipelines', 8, 'What does a Great Expectations check define?', jsonb_build_array('A cloud network route', 'An explicit expectation about data quality', 'A Spark executor', 'A dashboard layout'), 1, 'Expectations express checks such as uniqueness, nullability, and valid ranges.'),
  ('data-pipelines', 9, 'What should a data catalog help users discover?', jsonb_build_array('Only source code', 'Only billing totals', 'Datasets, ownership, descriptions, and lineage', 'Only failed jobs'), 2, 'Catalogs make datasets and their context easier to discover and govern.'),
  ('data-pipelines', 10, 'Which metric directly reflects streaming freshness?', jsonb_build_array('Consumer lag and end-to-end delay', 'Number of dashboard buttons', 'Source file name length', 'Number of DAG folders'), 0, 'Lag and end-to-end freshness show whether events reach consumers on time.'),

  ('interview-prep', 1, 'What should you clarify first in a system design interview?', jsonb_build_array('Users, requirements, scale, and freshness needs', 'The cloud vendor logo', 'The table colors', 'The programming language version only'), 0, 'Requirements and constraints shape a useful architecture.'),
  ('interview-prep', 2, 'When should a design choose streaming over batch?', jsonb_build_array('For every dataset', 'When latency requirements justify the added complexity', 'Only when data is small', 'When there are no consumers'), 1, 'Choose streaming when the required freshness cannot be met with simpler batch processing.'),
  ('interview-prep', 3, 'Why plan for schema evolution?', jsonb_build_array('It removes the need for tests', 'It guarantees no failures', 'Sources and consumers change over time', 'It replaces access control'), 2, 'Schema evolution must be handled as producer and consumer needs change.'),
  ('interview-prep', 4, 'What is the purpose of data observability?', jsonb_build_array('To hide pipeline failures', 'To replace data owners', 'To avoid alerting', 'To detect freshness, volume, and quality problems'), 3, 'Observability helps teams detect and diagnose issues in data products.'),
  ('interview-prep', 5, 'Why design a backfill strategy?', jsonb_build_array('To recompute or recover historical data safely', 'To delete all source data', 'To avoid version control', 'To disable retries'), 0, 'Backfills let teams recover or recompute historical outputs deliberately.'),
  ('interview-prep', 6, 'What does idempotency provide during recovery?', jsonb_build_array('Guaranteed faster network', 'Safe reruns without duplicate or inconsistent output', 'More dashboard colors', 'Automatic schema ownership'), 1, 'Idempotent processing makes reruns safe after partial failures.'),
  ('interview-prep', 7, 'How should cost be discussed in a system design?', jsonb_build_array('Ignore it until launch', 'Choose the most expensive service', 'Explain how workload and design choices affect cost', 'Treat it as unrelated to scale'), 2, 'Cost is a design tradeoff tied to storage, compute, latency, and scale.'),
  ('interview-prep', 8, 'What is a useful data quality strategy?', jsonb_build_array('Validate critical assumptions at pipeline boundaries', 'Check only whether a process exits', 'Remove all null values blindly', 'Skip ownership'), 0, 'Boundary checks make important data assumptions visible and actionable.'),
  ('interview-prep', 9, 'What is a good way to explain an architecture tradeoff?', jsonb_build_array('Name tools without context', 'State assumptions, options, and consequences', 'Avoid discussing failure modes', 'Repeat the requirement'), 1, 'Clear assumptions and consequences show why a design fits its constraints.'),
  ('interview-prep', 10, 'What should a strong system design answer include?', jsonb_build_array('Only a diagram', 'Only code', 'Ingestion, storage, processing, serving, and operations', 'Only a product name'), 2, 'A complete data design addresses the flow and how it is operated.')
) as questions(slug, sort_order, question, options, correct_index, explanation)
  on tracks.slug = questions.slug
on conflict (id) do update set
  track_id = excluded.track_id,
  question = excluded.question,
  options = excluded.options,
  correct_index = excluded.correct_index,
  explanation = excluded.explanation,
  sort_order = excluded.sort_order;

insert into public.track_questions (id, track_id, question, options, correct_index, explanation, sort_order)
select md5(questions.id_seed_slug || '-quiz-' || questions.sort_order::text)::uuid,
       tracks.id,
       questions.question,
       questions.options,
       questions.correct_index,
       questions.explanation,
       questions.sort_order
from public.tracks
join (values
  ('sql-data-modeling', 'sql-scd', 1, 'Which clause filters rows before aggregation?', jsonb_build_array('WHERE', 'HAVING', 'ORDER BY', 'LIMIT'), 0, 'WHERE filters source rows before grouping and aggregation.'),
  ('sql-data-modeling', 'sql-scd', 2, 'How should SQL test for a NULL value?', jsonb_build_array('column = NULL', 'column IS NULL', 'column == NULL', 'NULL(column)'), 1, 'SQL uses IS NULL and IS NOT NULL because NULL represents an unknown value.'),
  ('sql-data-modeling', 'sql-scd', 3, 'Which join retains every left-side row even without a match?', jsonb_build_array('INNER JOIN', 'CROSS JOIN', 'LEFT JOIN', 'NATURAL JOIN'), 2, 'LEFT JOIN retains left rows and fills unmatched right-side columns with NULL.'),
  ('sql-data-modeling', 'sql-scd', 4, 'What does GROUP BY do?', jsonb_build_array('Groups rows for aggregate calculations', 'Sorts the source permanently', 'Creates an index', 'Removes nulls automatically'), 0, 'GROUP BY forms groups over which aggregate functions calculate.'),
  ('sql-data-modeling', 'sql-scd', 5, 'Which clause filters groups after aggregation?', jsonb_build_array('WHERE', 'HAVING', 'FROM', 'JOIN'), 1, 'HAVING filters groups based on aggregate results.'),
  ('sql-data-modeling', 'sql-scd', 6, 'Which function chooses one deterministically ranked row per customer?', jsonb_build_array('SUM', 'COALESCE', 'ROW_NUMBER', 'COUNT'), 2, 'ROW_NUMBER with a partition and stable order selects one ranked row per customer.'),
  ('sql-data-modeling', 'sql-scd', 7, 'What does a running SUM window preserve?', jsonb_build_array('Each input row while adding an ordered cumulative value', 'Only one row for the whole table', 'Only distinct keys', 'The table definition'), 0, 'A window aggregate computes across rows while retaining row-level detail.'),
  ('sql-data-modeling', 'sql-scd', 8, 'What is a primary benefit of a CTE?', jsonb_build_array('It encrypts the database', 'It names a query step for clarity and reuse', 'It automatically indexes data', 'It removes the need for joins'), 1, 'A CTE gives a complex query a readable named intermediate step.'),
  ('sql-data-modeling', 'sql-scd', 9, 'What does fact-table grain describe?', jsonb_build_array('The database file size', 'The number of indexes', 'What one fact row represents', 'The query timeout'), 2, 'Grain defines the real-world event or measurement represented by one fact row.'),
  ('sql-data-modeling', 'sql-scd', 10, 'How does SCD Type 2 retain a prior dimension value?', jsonb_build_array('It overwrites the row', 'It inserts an effective-dated version and expires the old one', 'It removes the business key', 'It copies the value into every fact'), 1, 'Type 2 preserves history with new version rows and effective-date/current flags.'),

  ('python-data-engineering', 'python-data-engineering', 1, 'Which Python collection is best for key-to-value records?', jsonb_build_array('dict', 'set', 'range', 'bytes'), 0, 'A dictionary maps keys to values and is useful for named source fields.'),
  ('python-data-engineering', 'python-data-engineering', 2, 'What is a common use for a set in ETL code?', jsonb_build_array('Preserve duplicate rows', 'Fast membership and uniqueness checks', 'Store ordered columns', 'Represent a timestamp'), 1, 'Sets provide efficient membership checks and unique values.'),
  ('python-data-engineering', 'python-data-engineering', 3, 'What is the key benefit of a type hint?', jsonb_build_array('It encrypts input', 'It schedules the job', 'It documents expected types and supports tooling', 'It makes every function faster'), 2, 'Type hints document interfaces and enable editor and static-checker feedback.'),
  ('python-data-engineering', 'python-data-engineering', 4, 'Why use a generator for a large file?', jsonb_build_array('It yields records incrementally with bounded memory', 'It sorts records automatically', 'It disables exceptions', 'It converts every value to JSON'), 0, 'Generators produce items lazily rather than loading the full dataset into memory.'),
  ('python-data-engineering', 'python-data-engineering', 5, 'What does a with statement commonly guarantee?', jsonb_build_array('A network retry', 'Resource cleanup on block exit', 'A database commit in all cases', 'Automatic schema validation'), 1, 'Context managers release resources such as files even when an exception occurs.'),
  ('python-data-engineering', 'python-data-engineering', 6, 'What should an HTTP ingestion request set?', jsonb_build_array('No response checks', 'A hard-coded password in source', 'A timeout and status validation', 'An infinite retry loop'), 2, 'Timeouts bound worker time and status checks surface failed responses.'),
  ('python-data-engineering', 'python-data-engineering', 7, 'Why validate a JSON API response schema?', jsonb_build_array('To detect missing or changed fields before corrupting outputs', 'To increase network bandwidth', 'To avoid storing source IDs', 'To remove all nulls blindly'), 0, 'Schema checks catch source drift before invalid records reach downstream tables.'),
  ('python-data-engineering', 'python-data-engineering', 8, 'Which type is appropriate for exact decimal currency arithmetic?', jsonb_build_array('float', 'decimal.Decimal', 'set', 'complex'), 1, 'Decimal represents base-10 values without common binary floating-point rounding surprises.'),
  ('python-data-engineering', 'python-data-engineering', 9, 'What makes a database load idempotent?', jsonb_build_array('Generating a random target key each run', 'Appending the same rows unconditionally', 'Using stable keys and merge/upsert semantics', 'Skipping validation'), 2, 'Stable identifiers and upsert or merge operations make reruns converge on the same state.'),
  ('python-data-engineering', 'python-data-engineering', 10, 'What is useful structured log context for a data job?', jsonb_build_array('Run ID, row counts, source, and duration', 'Only a print statement', 'The full secret token', 'A random emoji'), 0, 'Operational context makes runs traceable and supports reconciliation without exposing secrets.'),

  ('pyspark-distributed', 'python-pyspark', 1, 'What triggers execution of a lazy Spark plan?', jsonb_build_array('A transformation declaration', 'An action such as count or write', 'Importing pyspark', 'Naming a DataFrame'), 1, 'Spark evaluates its lazy transformations when an action requests a result.'),
  ('pyspark-distributed', 'python-pyspark', 2, 'Why are DataFrames effective for structured Spark work?', jsonb_build_array('They run only on the driver', 'They automatically remove duplicates', 'Their named columns and plans can be optimized', 'They never require a shuffle'), 2, 'Spark can optimize a declarative DataFrame query plan.'),
  ('pyspark-distributed', 'python-pyspark', 3, 'Which is a built-in DataFrame transformation?', jsonb_build_array('withColumn', 'input', 'yield', 'mkdir'), 0, 'withColumn adds or replaces a column using Spark expressions.'),
  ('pyspark-distributed', 'python-pyspark', 4, 'When is a broadcast join appropriate?', jsonb_build_array('Both inputs exceed executor memory', 'A small lookup fits in executor memory', 'There is no join key', 'The result must be collected'), 1, 'Broadcasting a small relation can avoid shuffling a large relation.'),
  ('pyspark-distributed', 'python-pyspark', 5, 'What is a shuffle?', jsonb_build_array('A Python module import', 'A file extension', 'Redistribution of records across partitions or executors', 'A driver-only filter'), 2, 'Joins and aggregations may redistribute data across the cluster in a shuffle.'),
  ('pyspark-distributed', 'python-pyspark', 6, 'What does repartition usually do?', jsonb_build_array('Redistributes data and may cause a shuffle', 'Only renames a column', 'Deletes null rows', 'Starts a streaming query'), 0, 'Repartition changes the distribution and normally triggers data movement.'),
  ('pyspark-distributed', 'python-pyspark', 7, 'What is a common use of coalesce?', jsonb_build_array('Increase row precision', 'Reduce partition count with less movement', 'Broadcast a large table', 'Create a schema'), 1, 'Coalesce commonly reduces partitions without a full reshuffle.'),
  ('pyspark-distributed', 'python-pyspark', 8, 'Why avoid collect() on a large DataFrame?', jsonb_build_array('It removes the schema', 'It disables Spark SQL', 'It can exhaust driver memory', 'It changes Parquet to JSON'), 2, 'collect moves all records to the driver process and can overwhelm its memory.'),
  ('pyspark-distributed', 'python-pyspark', 9, 'Which expression is generally preferable to a Python UDF?', jsonb_build_array('A built-in Spark SQL function', 'A driver-side loop', 'A network call per row', 'A collect followed by Python'), 0, 'Built-in functions stay visible to Spark optimization and avoid per-row Python serialization.'),
  ('pyspark-distributed', 'python-pyspark', 10, 'What does a streaming watermark help bound?', jsonb_build_array('Driver CPU frequency', 'State retained for late event-time data', 'The number of Python files', 'Table names'), 1, 'Watermarks bound state while allowing a defined lateness interval.'),

  ('aws-cloud-de', 'aws-cloud', 1, 'What is Amazon S3 primarily used for?', jsonb_build_array('Durable object storage', 'Workflow scheduling', 'Relational row locking', 'Container orchestration'), 0, 'S3 stores durable objects and is commonly used for data lake zones.'),
  ('aws-cloud-de', 'aws-cloud', 2, 'What does the Glue Data Catalog store?', jsonb_build_array('EC2 host passwords', 'Table and schema metadata', 'Only dashboard images', 'Spark task logs only'), 1, 'The Glue Data Catalog exposes table schemas and storage metadata to data services.'),
  ('aws-cloud-de', 'aws-cloud', 3, 'What does an AWS Glue ETL job commonly use for distributed processing?', jsonb_build_array('Route 53', 'CloudFront', 'Apache Spark', 'IAM Access Analyzer'), 2, 'Glue ETL jobs commonly run Spark-based transformations.'),
  ('aws-cloud-de', 'aws-cloud', 4, 'What can a Glue job bookmark help track?', jsonb_build_array('Previously processed input', 'IAM policy size', 'Dashboard refresh color', 'VPC subnet names'), 0, 'Bookmarks help track processed source data for incremental jobs.'),
  ('aws-cloud-de', 'aws-cloud', 5, 'What is Amazon EMR used to run?', jsonb_build_array('A DNS zone', 'Managed big-data frameworks such as Spark', 'A BI semantic model only', 'A browser'), 1, 'EMR provides managed clusters for frameworks such as Spark.'),
  ('aws-cloud-de', 'aws-cloud', 6, 'How does Redshift commonly load files from S3 in parallel?', jsonb_build_array('INSERT one row per HTTP call', 'A browser upload', 'COPY', 'CloudTrail lookup'), 2, 'COPY loads data from S3 in parallel into Redshift tables.'),
  ('aws-cloud-de', 'aws-cloud', 7, 'How should a production workload receive AWS permissions?', jsonb_build_array('A least-privilege IAM role', 'A shared root password', 'A public bucket policy', 'A hard-coded long-term key'), 0, 'Workload roles with least privilege avoid shared credentials and reduce exposure.'),
  ('aws-cloud-de', 'aws-cloud', 8, 'What does an S3 lifecycle policy manage?', jsonb_build_array('Spark joins', 'Object transitions and expiration', 'SQL window frames', 'IAM user email'), 1, 'Lifecycle rules transition or expire objects according to retention needs.'),
  ('aws-cloud-de', 'aws-cloud', 9, 'What should guide S3 data partitioning?', jsonb_build_array('Random directory names', 'Every field in the schema', 'Common filters and file-size tradeoffs', 'The IAM role name'), 2, 'Partition for real query predicates while avoiding high-cardinality tiny-file layouts.'),
  ('aws-cloud-de', 'aws-cloud', 10, 'Which service is commonly used for AWS job metrics and alarms?', jsonb_build_array('CloudWatch', 'Route 53', 'S3 Select only', 'IAM Identity Center'), 0, 'CloudWatch collects metrics and supports alarms for job health and freshness.'),

  ('azure-cosmos-db', 'azure-cosmos-db', 1, 'What is an ADF linked service?', jsonb_build_array('A data connection definition', 'A Delta transaction', 'A SQL window', 'A Cosmos item'), 0, 'Linked services describe how ADF connects to a data store or compute service.'),
  ('azure-cosmos-db', 'azure-cosmos-db', 2, 'Why parameterize an ADF pipeline?', jsonb_build_array('To make every run use a different schema', 'To reuse it for paths, dates, and datasets', 'To store secrets in JSON', 'To disable monitoring'), 1, 'Parameters make pipelines reusable across tables, paths, and processing intervals.'),
  ('azure-cosmos-db', 'azure-cosmos-db', 3, 'What is a benefit of ADLS Gen2 hierarchical namespace?', jsonb_build_array('Automatic business definitions', 'No access control', 'Directory semantics and filesystem ACLs', 'No need for storage paths'), 2, 'Hierarchical namespace supports filesystem-like operations and directory ACLs.'),
  ('azure-cosmos-db', 'azure-cosmos-db', 4, 'Which format is commonly suited to analytical lake files?', jsonb_build_array('Parquet', 'BMP', 'EXE', 'MP3'), 0, 'Parquet is columnar and supports efficient analytical reads.'),
  ('azure-cosmos-db', 'azure-cosmos-db', 5, 'Which Synapse SQL feature queries files in a lake without first loading a dedicated table?', jsonb_build_array('COPY INTO only', 'OPENROWSET', 'Cosmos point read', 'Airflow XCom'), 1, 'OPENROWSET can query external files from serverless SQL.'),
  ('azure-cosmos-db', 'azure-cosmos-db', 6, 'When is a Synapse dedicated SQL pool useful?', jsonb_build_array('For a single local CSV only', 'For a key-value lookup', 'For repeated warehouse workloads needing provisioned distributed compute', 'For storing pipeline secrets'), 2, 'Dedicated pools provide provisioned distributed warehouse compute for repeated analytical workloads.'),
  ('azure-cosmos-db', 'azure-cosmos-db', 7, 'What does the Cosmos DB partition key determine?', jsonb_build_array('How items are distributed and queries routed', 'The ADF trigger schedule', 'The Synapse SQL dialect', 'The file compression codec'), 0, 'Partition keys influence distribution, scale, and query routing.'),
  ('azure-cosmos-db', 'azure-cosmos-db', 8, 'What do Request Units represent?', jsonb_build_array('A count of regions', 'A normalized measure of operation cost', 'A SQL table type', 'A pipeline schedule'), 1, 'RUs provide a normalized measure of Cosmos DB request consumption.'),
  ('azure-cosmos-db', 'azure-cosmos-db', 9, 'What makes a Cosmos DB point read targeted?', jsonb_build_array('Container name only', 'A full cross-partition scan', 'Item ID and partition key', 'A Synapse workspace name'), 2, 'The item ID and partition key locate the item directly.'),
  ('azure-cosmos-db', 'azure-cosmos-db', 10, 'How can analytics consume Cosmos changes without large operational scans?', jsonb_build_array('Use the change feed or controlled export', 'Run unbounded cross-partition queries hourly', 'Disable the partition key', 'Store the data in ADF parameters'), 0, 'Change-feed or export patterns separate analytics extraction from latency-sensitive operations.'),

  ('databricks-delta-lake', 'databricks-delta-lake', 1, 'What belongs in the Bronze medallion layer?', jsonb_build_array('Source-shaped data with ingestion context', 'Only executive dashboards', 'Only final aggregates', 'Deleted records only'), 0, 'Bronze preserves source evidence and ingestion metadata for later replay.'),
  ('databricks-delta-lake', 'databricks-delta-lake', 2, 'What is a common Silver-layer responsibility?', jsonb_build_array('Present board-ready KPIs only', 'Standardize, validate, and deduplicate data', 'Store cloud credentials', 'Replace source retention'), 1, 'Silver applies standardization, type handling, deduplication, and quality checks.'),
  ('databricks-delta-lake', 'databricks-delta-lake', 3, 'What is a typical Gold table?', jsonb_build_array('Unparsed source bytes', 'A notebook log', 'A business-ready model or aggregate', 'A checkpoint file'), 2, 'Gold contains stable business-oriented models and metrics for consumers.'),
  ('databricks-delta-lake', 'databricks-delta-lake', 4, 'What does the Delta transaction log provide?', jsonb_build_array('Atomic table versions and commit history', 'A Kafka consumer group', 'A VM image', 'A dashboard theme'), 0, 'The log records commits and enables consistent table versions.'),
  ('databricks-delta-lake', 'databricks-delta-lake', 5, 'Which operation performs matched updates and unmatched inserts?', jsonb_build_array('VACUUM', 'MERGE', 'SHOW TABLES', 'CACHE TABLE only'), 1, 'MERGE applies matched and unmatched changes using a join condition.'),
  ('databricks-delta-lake', 'databricks-delta-lake', 6, 'What does time travel read?', jsonb_build_array('Only the newest file', 'A random executor', 'A prior committed table version', 'A catalog permission'), 2, 'Time travel lets a reader query a retained earlier table version.'),
  ('databricks-delta-lake', 'databricks-delta-lake', 7, 'What is a main purpose of OPTIMIZE?', jsonb_build_array('Compact small files', 'Delete the transaction log immediately', 'Change the business key', 'Schedule a notebook'), 0, 'OPTIMIZE compacts files to reduce small-file and metadata overhead.'),
  ('databricks-delta-lake', 'databricks-delta-lake', 8, 'When can Z-Order improve a query?', jsonb_build_array('For every column regardless of filters', 'When selective filters use the chosen columns', 'Only when data is CSV', 'When the table has no statistics'), 1, 'Z-Order can improve data skipping for selective filters on chosen columns.'),
  ('databricks-delta-lake', 'databricks-delta-lake', 9, 'What should be considered before VACUUM?', jsonb_build_array('Dashboard names', 'Python indentation', 'Retention and historical recovery requirements', 'Notebook cell order'), 2, 'VACUUM can remove old files required for time travel, so retention must be deliberate.'),
  ('databricks-delta-lake', 'databricks-delta-lake', 10, 'What does a streaming checkpoint store?', jsonb_build_array('Offsets and state for query recovery', 'Only table descriptions', 'IAM policy text', 'A screenshot of the notebook'), 0, 'Checkpoints preserve progress and state so a streaming query can recover consistently.'),

  ('big-data-cicd', 'data-pipelines', 1, 'What is a Kafka topic?', jsonb_build_array('A named log of event records', 'An Airflow worker', 'A dbt test', 'A SQL index'), 0, 'Topics are named Kafka logs divided into partitions.'),
  ('big-data-cicd', 'data-pipelines', 2, 'Where does Kafka guarantee record order?', jsonb_build_array('Across all topics globally', 'Within a partition', 'Across unrelated clusters', 'Only after a dbt run'), 1, 'Kafka ordering is defined within a partition, not globally across a topic.'),
  ('big-data-cicd', 'data-pipelines', 3, 'When should a consumer commit an offset?', jsonb_build_array('Before reading the record', 'At process startup only', 'After output is durable or transactionally coordinated', 'Only after deleting the topic'), 2, 'Committing after durable processing avoids skipping records after a crash.'),
  ('big-data-cicd', 'data-pipelines', 4, 'What is an Airflow DAG?', jsonb_build_array('A directed acyclic graph of tasks and dependencies', 'A Delta table', 'A Kafka offset', 'A database view'), 0, 'Airflow represents workflows as DAGs of dependent tasks.'),
  ('big-data-cicd', 'data-pipelines', 5, 'What is a good value to pass through Airflow XCom?', jsonb_build_array('A multi-gigabyte DataFrame', 'A small path or run identifier', 'A production password', 'An entire Parquet dataset'), 1, 'XCom is for small coordination metadata; data belongs in durable storage.'),
  ('big-data-cicd', 'data-pipelines', 6, 'What does dbt ref() create?', jsonb_build_array('A cloud role', 'A Kafka topic', 'A model dependency in the DAG', 'An Airflow connection'), 2, 'ref() links models and records build dependencies.'),
  ('big-data-cicd', 'data-pipelines', 7, 'Which dbt test checks duplicate keys?', jsonb_build_array('unique', 'accepted_values only', 'freshness only', 'not_null'), 0, 'The unique test asserts that a column or combination has no duplicate values.'),
  ('big-data-cicd', 'data-pipelines', 8, 'What is the goal of continuous integration?', jsonb_build_array('Deploy every unreviewed change directly', 'Validate proposed changes with repeatable checks', 'Store secrets in Git', 'Disable tests'), 1, 'CI runs automated checks so defects are caught before changes are merged.'),
  ('big-data-cicd', 'data-pipelines', 9, 'Where should deployment credentials be stored?', jsonb_build_array('In source code', 'In public logs', 'In a managed secret store or workload identity', 'In a dbt model comment'), 2, 'Managed secrets or workload identities keep credentials out of code and logs.'),
  ('big-data-cicd', 'data-pipelines', 10, 'What should a data quality gate check?', jsonb_build_array('Critical uniqueness, validity, completeness, and freshness rules', 'Only job process exit code', 'Only file names', 'Only dashboard colors'), 0, 'A quality gate checks whether the data meets meaningful consumer expectations.'),

  ('interview-prep-system-design', 'interview-prep', 1, 'What should be clarified first in a design interview?', jsonb_build_array('Users, volume, latency, correctness, and retention', 'A preferred vendor name', 'The dashboard color', 'The framework version only'), 0, 'Requirements and constraints determine which architecture is appropriate.'),
  ('interview-prep-system-design', 'interview-prep', 2, 'How should throughput estimates be presented?', jsonb_build_array('As an unexplained guess', 'State assumptions and show the calculation', 'Avoid estimating', 'Use only annual storage'), 1, 'Explicit assumptions and a simple calculation make capacity estimates reviewable.'),
  ('interview-prep-system-design', 'interview-prep', 3, 'When is streaming preferable to batch?', jsonb_build_array('Always', 'Only for static reference tables', 'When required freshness justifies its complexity', 'When there are no consumers'), 2, 'Streaming is justified when batch cannot meet the required freshness.'),
  ('interview-prep-system-design', 'interview-prep', 4, 'Why define the grain of a fact table?', jsonb_build_array('To state what one row represents and prevent double counting', 'To select a cloud region', 'To set retry count', 'To name the Airflow DAG'), 0, 'A documented grain governs measures and joins and avoids duplicate counting.'),
  ('interview-prep-system-design', 'interview-prep', 5, 'What is idempotent processing?', jsonb_build_array('A run that never fails', 'A rerun that does not create duplicate or inconsistent output', 'A query with no filters', 'A pipeline without logs'), 1, 'Idempotence makes retries safe for the same input.'),
  ('interview-prep-system-design', 'interview-prep', 6, 'What is event time?', jsonb_build_array('When a consumer commits an offset', 'When a task starts', 'When the source event occurred', 'When a dashboard refreshes'), 2, 'Event time is the timestamp of occurrence at the source, distinct from processing time.'),
  ('interview-prep-system-design', 'interview-prep', 7, 'What is a backfill?', jsonb_build_array('A deliberate reprocessing of historical data', 'A Kafka partition key', 'A type hint', 'An IAM policy'), 0, 'A backfill recomputes a historical interval or dataset after a fix or recovery.'),
  ('interview-prep-system-design', 'interview-prep', 8, 'What makes a data SLO useful?', jsonb_build_array('It has no threshold', 'It defines measurable freshness or quality with an owner', 'It only names a tool', 'It is hidden from consumers'), 1, 'A measurable objective and ownership make service health actionable.'),
  ('interview-prep-system-design', 'interview-prep', 9, 'What is least privilege?', jsonb_build_array('Give all users admin access', 'Use one shared password', 'Grant each identity only required permissions', 'Disable audit logs'), 2, 'Least privilege limits access to what a workload or person needs.'),
  ('interview-prep-system-design', 'interview-prep', 10, 'How should a design tradeoff be explained?', jsonb_build_array('Tie options to requirements and operational consequences', 'List tools without reasoning', 'Avoid failure scenarios', 'Claim one tool is always best'), 0, 'A clear tradeoff connects requirements, alternatives, consequences, and failure handling.')
) as questions(slug, id_seed_slug, sort_order, question, options, correct_index, explanation)
  on tracks.slug = questions.slug
on conflict (id) do update set
  track_id = excluded.track_id,
  question = excluded.question,
  options = excluded.options,
  correct_index = excluded.correct_index,
  explanation = excluded.explanation,
  sort_order = excluded.sort_order;
