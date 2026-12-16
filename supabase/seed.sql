-- DE Launchpad starter curriculum. Safe to re-run: track and resource IDs are stable.
insert into public.tracks (id, slug, title, description, overview, sort_order)
values
  ('a0000000-0000-4000-8000-000000000001', 'aws-cloud', 'AWS Cloud', 'AWS S3, Glue, EMR, Redshift, and the cloud foundations behind reliable data systems.', 'Use S3, Glue, and EMR to build data engineering workflows; analyze curated data in Redshift; and connect trusted metrics to data and business analytics.', 2),
  ('a0000000-0000-4000-8000-000000000002', 'azure-cosmos-db', 'Azure & Cosmos DB', 'Azure Data Factory, ADLS, Synapse, Cosmos DB, and cloud data integration patterns.', 'Use ADF and ADLS to move and store analytical data, Synapse to query it, and Cosmos DB for operational applications that feed data engineering and business analytics.', 3),
  ('a0000000-0000-4000-8000-000000000003', 'sql-scd', 'SQL & SCD Type 1/2', 'Window functions, CTEs, dimensional schemas, and slowly changing dimensions.', 'SQL transforms and models data for engineering pipelines, powers data analytics, and gives business analysts reliable metrics. SCD techniques preserve the history those decisions depend on.', 1),
  ('a0000000-0000-4000-8000-000000000004', 'python-pyspark', 'Python & PySpark', 'Python, Spark RDDs and DataFrames, distributed processing, Parquet, and Delta Lake.', 'Use Python and PySpark to engineer distributed datasets, prepare analytical tables, and deliver consistent data products for business reporting.', 4),
  ('a0000000-0000-4000-8000-000000000005', 'data-pipelines', 'Data Pipelines', 'Kafka streaming, Airflow orchestration, dbt transformations, CI/CD, and data quality.', 'Build dependable batch and streaming pipelines, publish analytics-ready models, and keep business dashboards fresh with orchestration, testing, and observability.', 5),
  ('a0000000-0000-4000-8000-000000000006', 'interview-prep', 'Interview Prep', 'Practice end-to-end system design and communicate data engineering tradeoffs.', 'Practice designing data engineering systems, translating analytical requirements into trustworthy datasets, and explaining business impact and tradeoffs clearly.', 6)
on conflict (slug) do update set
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
join public.tracks on tracks.slug = seed.slug
on conflict (id) do update set
  track_id = excluded.track_id,
  title = excluded.title,
  resource_type = excluded.resource_type,
  content_markdown = excluded.content_markdown,
  external_url = excluded.external_url,
  sort_order = excluded.sort_order;

insert into public.resources (id, track_id, title, resource_type, content_markdown, sort_order, module_number)
select (
         substr(md5(tracks.slug || '-module-' || modules.module_number::text), 1, 8) || '-' ||
         substr(md5(tracks.slug || '-module-' || modules.module_number::text), 9, 4) || '-' ||
         substr(md5(tracks.slug || '-module-' || modules.module_number::text), 13, 4) || '-' ||
         substr(md5(tracks.slug || '-module-' || modules.module_number::text), 17, 4) || '-' ||
         substr(md5(tracks.slug || '-module-' || modules.module_number::text), 21, 12)
       )::uuid,
       tracks.id,
       'Module ' || modules.module_number || ': ' || modules.title,
       'note'::public.resource_type,
       '## ' || modules.title || E'\n\n' ||
       'This module applies to **' || tracks.title || '**. ' || tracks.description || E'\n\n' ||
       modules.content_markdown,
       100,
       modules.module_number
from public.tracks
cross join (values
  (1, 'Foundations', 'Identify the system goal, its inputs and outputs, and the role this technology plays in a dependable data platform. Write down the key terms before selecting tools.'),
  (2, 'Core Concepts', 'Compare the core concepts and their tradeoffs. Relate each choice to data volume, latency, access patterns, correctness, and the people who consume the result.'),
  (3, 'Hands-on Workflows', 'Trace a practical workflow from source to useful output. Make transformations explicit, validate assumptions, and keep the result repeatable.'),
  (4, 'Reliability & Operations', 'Plan for data quality, schema change, retries, observability, access control, and recovery. A successful run should be verifiable, not merely complete.'),
  (5, 'Applied Design', 'Design an end-to-end solution for a realistic requirement. Explain the assumptions, architecture, operational risks, and how the output supports data and business analytics.')
) as modules(module_number, title, content_markdown)
on conflict (id) do update set
  track_id = excluded.track_id,
  title = excluded.title,
  resource_type = excluded.resource_type,
  content_markdown = excluded.content_markdown,
  external_url = excluded.external_url,
  sort_order = excluded.sort_order,
  module_number = excluded.module_number;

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
