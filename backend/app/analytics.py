"""The 6 analytical views.

Each function takes a normalized long-form DataFrame and returns a JSON-friendly dict
that the frontend can render with minimal transformation.
"""
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler


def overview_stats(df: pd.DataFrame) -> dict[str, object]:
    return {
        "student_count": int(df["student_id"].nunique()),
        "topic_count": int(df["topic"].nunique()) if "topic" in df.columns else 0,
        "assessment_count": int(len(df)),
        "mean_pct": float(df["pct"].mean()),
        "median_pct": float(df["pct"].median()),
        "pct_below_40": float((df.groupby("student_id")["pct"].mean() < 0.4).mean()),
    }


def at_risk_students(df: pd.DataFrame, threshold: float = 0.4) -> list[dict[str, object]]:
    by_student = df.groupby("student_id").agg(
        mean_pct=("pct", "mean"),
        n_assessments=("pct", "count"),
    ).reset_index()
    at_risk = by_student[by_student["mean_pct"] < threshold].sort_values("mean_pct")
    return at_risk.to_dict(orient="records")


def topic_heatmap(df: pd.DataFrame) -> dict[str, object]:
    if "topic" not in df.columns:
        return {"students": [], "topics": [], "matrix": []}
    pivot = df.pivot_table(index="student_id", columns="topic", values="pct", aggfunc="mean")
    return {
        "students": pivot.index.tolist(),
        "topics": pivot.columns.tolist(),
        "matrix": pivot.fillna(np.nan).round(3).where(pd.notna, None).values.tolist(),
    }


def percentile_bands(df: pd.DataFrame) -> dict[str, object]:
    by_student = df.groupby("student_id")["pct"].mean()
    bands = pd.cut(by_student, bins=[0, 0.25, 0.5, 0.75, 1.0], labels=["P0-25", "P25-50", "P50-75", "P75-100"])
    counts = bands.value_counts().reindex(["P0-25", "P25-50", "P50-75", "P75-100"], fill_value=0)
    return {"bands": counts.index.tolist(), "counts": counts.values.tolist()}


def cohort_progression(df: pd.DataFrame) -> dict[str, object]:
    if "assessment_date" not in df.columns:
        return {"dates": [], "mean_pct": []}
    by_date = df.dropna(subset=["assessment_date"]).groupby("assessment_date")["pct"].mean().sort_index()
    return {
        "dates": [d.isoformat() for d in by_date.index],
        "mean_pct": by_date.values.round(3).tolist(),
    }


def kmeans_clusters(df: pd.DataFrame, k: int = 4) -> dict[str, object]:
    """2-D clustering: current performance vs improvement velocity.

    Velocity = slope of pct vs assessment_index for each student (0 if too few points).
    """
    features = _student_features(df)
    if len(features) < k:
        return {"students": [], "labels": [], "centers": [], "features": []}

    scaler = StandardScaler()
    X = scaler.fit_transform(features[["current", "velocity"]].values)
    km = KMeans(n_clusters=k, n_init=10, random_state=42).fit(X)
    features["cluster"] = km.labels_
    return {
        "students": features["student_id"].tolist(),
        "labels": features["cluster"].tolist(),
        "current": features["current"].round(3).tolist(),
        "velocity": features["velocity"].round(4).tolist(),
        "centers_scaled": km.cluster_centers_.tolist(),
    }


def _student_features(df: pd.DataFrame) -> pd.DataFrame:
    rows = []
    for sid, grp in df.groupby("student_id"):
        if "assessment_date" in grp.columns and grp["assessment_date"].notna().any():
            grp_sorted = grp.sort_values("assessment_date")
            current = float(grp_sorted["pct"].tail(3).mean())
        else:
            grp_sorted = grp
            current = float(grp["pct"].mean())

        if len(grp_sorted) >= 2:
            x = np.arange(len(grp_sorted))
            y = grp_sorted["pct"].values
            velocity = float(np.polyfit(x, y, 1)[0])
        else:
            velocity = 0.0
        rows.append({"student_id": sid, "current": current, "velocity": velocity})
    return pd.DataFrame(rows)
