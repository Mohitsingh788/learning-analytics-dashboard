import { useQuery } from "@tanstack/react-query";
import { fetchView } from "../api";

interface Overview {
  student_count: number;
  topic_count: number;
  assessment_count: number;
  mean_pct: number;
  median_pct: number;
  pct_below_40: number;
}

export function OverviewView() {
  const q = useQuery({ queryKey: ["overview"], queryFn: () => fetchView<Overview>("/views/overview") });

  if (q.isLoading) return <p>Loading…</p>;
  if (q.error) return <p className="text-red-600">{(q.error as Error).message}</p>;
  const o = q.data!;

  const cards = [
    { label: "Students", value: o.student_count },
    { label: "Topics", value: o.topic_count },
    { label: "Assessments", value: o.assessment_count },
    { label: "Mean %", value: `${(o.mean_pct * 100).toFixed(1)}%` },
    { label: "Median %", value: `${(o.median_pct * 100).toFixed(1)}%` },
    { label: "Students below 40%", value: `${(o.pct_below_40 * 100).toFixed(1)}%` },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {cards.map((c) => (
        <div key={c.label} className="rounded-lg border bg-white p-4 shadow-sm">
          <div className="text-xs uppercase tracking-wide text-slate-500">{c.label}</div>
          <div className="mt-1 text-2xl font-semibold text-slate-800">{c.value}</div>
        </div>
      ))}
    </div>
  );
}
