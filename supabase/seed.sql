-- DE Launchpad starter curriculum. Safe to re-run: track and resource IDs are stable.
insert into public.tracks (id, slug, title, description, sort_order)
values
  ('a0000000-0000-4000-8000-000000000001', 'aws-cloud', 'AWS Cloud', 'AWS S3, Glue, EMR, Redshift, and the cloud foundations behind reliable data systems.', 1),
  ('a0000000-0000-4000-8000-000000000002', 'azure-cosmos-db', 'Azure & Cosmos DB', 'Azure Data Factory, ADLS, Synapse, Cosmos DB, and cloud data integration patterns.', 2),
  ('a0000000-0000-4000-8000-000000000003', 'sql-scd', 'SQL & SCD Type 1/2', 'Window functions, CTEs, dimensional schemas, and slowly changing dimensions.', 3),
  ('a0000000-0000-4000-8000-000000000004', 'python-pyspark', 'Python & PySpark', 'Python, Spark RDDs and DataFrames, distributed processing, Parquet, and Delta Lake.', 4),
  ('a0000000-0000-4000-8000-000000000005', 'data-pipelines', 'Data Pipelines', 'Kafka streaming, Airflow orchestration, dbt transformations, CI/CD, and data quality.', 5),
  ('a0000000-0000-4000-8000-000000000006', 'interview-prep', 'Interview Prep', 'Practice end-to-end system design and communicate data engineering tradeoffs.', 6)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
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
join public.tracks on tracks.slug = seed.slug
on conflict (id) do update set
  track_id = excluded.track_id,
  title = excluded.title,
  resource_type = excluded.resource_type,
  content_markdown = excluded.content_markdown,
  external_url = excluded.external_url,
  sort_order = excluded.sort_order;
