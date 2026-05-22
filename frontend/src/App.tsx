import { useState } from "react";
import { uploadCsv, downloadPdf } from "./api";
import { OverviewView } from "./views/OverviewView";
import { AtRiskView } from "./views/AtRiskView";
import { HeatmapView } from "./views/HeatmapView";
import { PercentileView } from "./views/PercentileView";
import { ProgressionView } from "./views/ProgressionView";
import { ClustersView } from "./views/ClustersView";

type Tab = "overview" | "at-risk" | "heatmap" | "percentiles" | "progression" | "clusters";
const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "at-risk", label: "At-risk" },
  { id: "heatmap", label: "Topic heatmap" },
  { id: "percentiles", label: "Percentile bands" },
  { id: "progression", label: "Cohort progression" },
  { id: "clusters", label: "K-Means clusters" },
];

export default function App() {
  const [uploaded, setUploaded] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [uploadInfo, setUploadInfo] = useState<string>("");

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const info = await uploadCsv(file);
      setUploadInfo(`Loaded ${info.rows} rows from ${file.name}`);
      setUploaded(true);
    } catch (err) {
      setUploadInfo(`Upload failed: ${(err as Error).message}`);
    }
  }

  return (
    <div className="mx-auto max-w-6xl p-6 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Learning Analytics Dashboard</h1>
          <p className="text-slate-600">Drop a classroom scores CSV to see at-risk students, weak topics, and cohort trends.</p>
        </div>
        <button
          onClick={downloadPdf}
          disabled={!uploaded}
          className="rounded bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          Export PDF
        </button>
      </header>

      <section className="rounded-lg border bg-white p-4 shadow-sm">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Upload classroom scores CSV</span>
          <input type="file" accept=".csv" onChange={onUpload} className="mt-1 block w-full text-sm" />
        </label>
        {uploadInfo && <p className="mt-2 text-sm text-slate-600">{uploadInfo}</p>}
      </section>

      {uploaded && (
        <>
          <nav className="flex flex-wrap gap-2 border-b">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3 py-2 text-sm font-medium ${
                  tab === t.id ? "border-b-2 border-indigo-600 text-indigo-700" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <main>
            {tab === "overview" && <OverviewView />}
            {tab === "at-risk" && <AtRiskView />}
            {tab === "heatmap" && <HeatmapView />}
            {tab === "percentiles" && <PercentileView />}
            {tab === "progression" && <ProgressionView />}
            {tab === "clusters" && <ClustersView />}
          </main>
        </>
      )}
    </div>
  );
}
