# Learning Analytics Dashboard

An interactive dashboard that ingests classroom score CSVs and surfaces at-risk students, weak topic clusters, and cohort-progression trends.

## Highlights

- **6 analytical views**: overview, topic heatmap, percentile bands, at-risk list, cohort progression, and K-Means student clusters
- **K-Means model** groups students by score-improvement velocity to flag intervention priority
- Designed for non-technical educators: **drag-and-drop CSV upload**, auto-detected schema, and **one-click PDF report export**
- Sample classroom dataset included so reviewers can click through without supplying their own data

## Stack

- **Backend:** Python 3.11, FastAPI, pandas, scikit-learn, ReportLab (PDF export)
- **Frontend:** React 18, TypeScript, Vite, Recharts, TanStack Query, Tailwind CSS

## Project layout

```
learning-analytics-dashboard/
├── backend/
│   ├── app/
│   │   ├── main.py         API entrypoint + upload route
│   │   ├── ingest.py       CSV parsing + schema auto-detection
│   │   ├── analytics.py    At-risk, heatmaps, percentiles, K-Means
│   │   ├── reports.py      One-click PDF report
│   │   └── models.py
│   ├── requirements.txt
│   └── sample_data/
│       └── classroom_scores_sample.csv
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   └── views/          6 analytical views
│   └── package.json
└── docs/
```

## Quickstart

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API on http://localhost:8000, interactive docs at http://localhost:8000/docs.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

App on http://localhost:5173.

## Expected CSV shape

The auto-detector handles two layouts:

**Long form** (one row per (student, topic, assessment)):

```
student_id,student_name,topic,assessment_date,score,max_score
S001,Aisha,Algebra,2026-04-01,18,25
S001,Aisha,Geometry,2026-04-01,12,20
```

**Wide form** (one row per student, columns per topic):

```
student_id,student_name,Algebra,Geometry,Probability
S001,Aisha,72,60,80
```

Missing columns are tolerated; the dashboard adapts what it shows to what's present.

## The K-Means clustering view

Students are clustered on a 2-D feature space:

- **current performance** — most-recent percentile across topics
- **improvement velocity** — slope of their score series over the last N assessments

`k` defaults to 4: *high-and-rising*, *high-but-plateaued*, *low-but-rising*, *low-and-declining*. The dashboard surfaces the *low-and-declining* cluster as the intervention priority list.

## Status

MVP end-to-end working as of 2026-05-23. Upload the bundled sample CSV (`backend/sample_data/classroom_scores_sample.csv`) and all 6 views populate; PDF export downloads a valid report.

## Roadmap

- [x] CSV upload + schema detection (long + wide layouts)
- [x] Overview view (KPIs)
- [x] At-risk students view
- [x] Topic heatmap (color-graded HSL cells)
- [x] Percentile bands bar chart
- [x] Cohort progression line chart
- [x] K-Means clusters scatter (current % vs improvement velocity)
- [x] One-click PDF export
- [x] Sample dataset
- [ ] Chart thumbnails in the PDF report (currently text + tables only)
- [ ] Wide-form CSV smoke test (long form is what the sample exercises)
- [ ] Postgres-backed persistence (currently in-memory, dies on backend restart)
- [ ] Deployed demo URL

## License

MIT — see [LICENSE](LICENSE).
