"""CSV ingestion with auto schema detection.

Accepts two layouts:
  - long: rows like (student_id, student_name, topic, assessment_date, score, max_score)
  - wide: rows like (student_id, student_name, <topic1>, <topic2>, ...)

Returns a normalized long-form DataFrame plus a schema descriptor.
"""
import io
import pandas as pd


REQUIRED_LONG = {"student_id", "score"}
TOPIC_HINTS = {"topic", "subject", "skill"}


def parse_csv(raw: bytes, filename: str) -> tuple[pd.DataFrame, dict[str, object]]:
    df = pd.read_csv(io.BytesIO(raw))
    df.columns = [c.strip() for c in df.columns]

    if REQUIRED_LONG.issubset({c.lower() for c in df.columns}):
        df = _normalize_long(df)
        layout = "long"
    else:
        df = _normalize_wide(df)
        layout = "wide"

    schema = {
        "layout": layout,
        "columns": list(df.columns),
        "detected_topics": sorted(df["topic"].dropna().unique().tolist()) if "topic" in df.columns else [],
        "row_count": int(len(df)),
        "filename": filename,
    }
    return df, schema


def _normalize_long(df: pd.DataFrame) -> pd.DataFrame:
    df = df.rename(columns={c: c.lower() for c in df.columns})
    if "max_score" not in df.columns:
        df["max_score"] = 100.0
    df["pct"] = df["score"] / df["max_score"]
    if "assessment_date" in df.columns:
        df["assessment_date"] = pd.to_datetime(df["assessment_date"], errors="coerce")
    return df


def _normalize_wide(df: pd.DataFrame) -> pd.DataFrame:
    id_cols = [c for c in df.columns if c.lower() in {"student_id", "student_name", "cohort"}]
    topic_cols = [c for c in df.columns if c not in id_cols]
    melted = df.melt(id_vars=id_cols, value_vars=topic_cols, var_name="topic", value_name="score")
    melted = melted.rename(columns={c: c.lower() for c in melted.columns})
    melted["max_score"] = 100.0
    melted["pct"] = melted["score"] / melted["max_score"]
    return melted
