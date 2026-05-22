from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import io

from .ingest import parse_csv
from .analytics import (
    overview_stats,
    at_risk_students,
    topic_heatmap,
    percentile_bands,
    cohort_progression,
    kmeans_clusters,
)
from .reports import build_pdf_report

app = FastAPI(title="Learning Analytics Dashboard", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory store for the most recently uploaded dataset (dev only).
_dataset: dict[str, object] = {}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/upload")
async def upload(file: UploadFile = File(...)) -> dict[str, object]:
    raw = await file.read()
    df, schema = parse_csv(raw, filename=file.filename or "upload.csv")
    _dataset["df"] = df
    _dataset["schema"] = schema
    return {"rows": int(len(df)), "schema": schema}


@app.get("/views/overview")
def view_overview() -> dict[str, object]:
    return overview_stats(_require_df())


@app.get("/views/at-risk")
def view_at_risk(threshold: float = 0.4) -> list[dict[str, object]]:
    return at_risk_students(_require_df(), threshold=threshold)


@app.get("/views/heatmap")
def view_heatmap() -> dict[str, object]:
    return topic_heatmap(_require_df())


@app.get("/views/percentiles")
def view_percentiles() -> dict[str, object]:
    return percentile_bands(_require_df())


@app.get("/views/progression")
def view_progression() -> dict[str, object]:
    return cohort_progression(_require_df())


@app.get("/views/clusters")
def view_clusters(k: int = 4) -> dict[str, object]:
    return kmeans_clusters(_require_df(), k=k)


@app.get("/export/pdf")
def export_pdf() -> StreamingResponse:
    df = _require_df()
    pdf_bytes = build_pdf_report(df)
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="report.pdf"'},
    )


def _require_df():
    df = _dataset.get("df")
    if df is None:
        raise HTTPException(status_code=400, detail="Upload a CSV first via POST /upload")
    return df
