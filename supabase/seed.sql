-- DE Launchpad starter curriculum. Safe to re-run: track and resource IDs are stable.
insert into public.tracks (id, slug, title, description, sort_order)
values
  ('a0000000-0000-4000-8000-000000000001', 'aws-cloud', 'AWS Cloud', 'Core AWS services, cloud fundamentals, storage, compute, and data engineering patterns.', 1),
  ('a0000000-0000-4000-8000-000000000002', 'azure-cosmos-db', 'Azure & Cosmos DB', 'Explore Azure data services and the globally distributed Cosmos DB database.', 2),
  ('a0000000-0000-4000-8000-000000000003', 'sql-scd', 'SQL & SCD Type 1/2', 'Practice SQL and learn how dimensional models track changing data.', 3),
  ('a0000000-0000-4000-8000-000000000004', 'python-pyspark', 'Python & PySpark', 'Build Python foundations and process distributed data with Apache Spark.', 4),
  ('a0000000-0000-4000-8000-000000000005', 'data-pipelines', 'Data Pipelines', 'Understand reliable ingestion, transformation, orchestration, and monitoring.', 5),
  ('a0000000-0000-4000-8000-000000000006', 'interview-prep', 'Interview Prep', 'Review common data engineering questions and structure clear answers.', 6)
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
