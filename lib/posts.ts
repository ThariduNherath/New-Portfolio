export type Block = { t: "h" | "p" | "code"; v: string };
export type Post = { slug: string; title: string; date: string; tag: string; summary: string; body: Block[] };

export const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const posts: Post[] = [
  {
    slug: "airflow-dag-basics",
    title: "Airflow DAGs: what I wish I knew earlier",
    date: "2026-11-05",
    tag: "Data Engineering",
    summary: "A minimal DAG, plus the beginner mistakes that cost me the most time.",
    body: [
      { t: "p", v: "A DAG is just a Python file that describes tasks and the order they run in. Airflow reads it, schedules it, and tracks every run." },
      { t: "h", v: "Minimal DAG" },
      {
        t: "code",
        v: `from airflow import DAG
from airflow.operators.python import PythonOperator
from datetime import datetime

def extract():
    print("pull data from the source")

with DAG(
    "market_pulse",
    start_date=datetime(2026, 1, 1),
    schedule="@daily",
    catchup=False,
) as dag:
    PythonOperator(task_id="extract", python_callable=extract)`,
      },
      { t: "h", v: "Things that tripped me up" },
      { t: "p", v: "Set catchup=False unless you really want Airflow to backfill every missed interval since start_date. Keep tasks idempotent so a retry never duplicates data. Pass small values between tasks and keep big data in a database or object store, not in XCom." },
    ],
  },
  {
    slug: "etl-vs-elt",
    title: "ETL vs ELT in one page",
    date: "2026-11-09",
    tag: "Data Engineering",
    summary: "Where the transform step happens, and how I decide which to use.",
    body: [
      { t: "p", v: "ETL transforms data before loading it into the warehouse. ELT loads the raw data first and transforms it inside the warehouse, usually with SQL." },
      { t: "h", v: "When I pick which" },
      { t: "p", v: "ETL fits small pipelines and data that must be cleaned or masked before storage. ELT fits modern warehouses where storage is cheap and you want to re-run transformations without fetching the source again." },
    ],
  },
];