import { useQuery } from "@tanstack/react-query";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { fetchView } from "../api";

interface Progression {
  dates: string[];
  mean_pct: number[];
}

export function ProgressionView() {
  const q = useQuery({ queryKey: ["progression"], queryFn: () => fetchView<Progression>("/views/progression") });

  if (q.isLoading) return <p>Loading…</p>;
  if (q.error) return <p className="text-red-600">{(q.error as Error).message}</p>;
  const data = q.data!.dates.map((d, i) => ({
    date: d.slice(0, 10),
    mean_pct: Math.round(q.data!.mean_pct[i] * 1000) / 10,
  }));

  if (data.length === 0) return <p className="text-slate-600">No assessment_date column in the upload — progression chart skipped.</p>;

  return (
    <div className="h-80 rounded-lg border bg-white p-4 shadow-sm">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="date" />
          <YAxis domain={[0, 100]} unit="%" />
          <Tooltip />
          <Line type="monotone" dataKey="mean_pct" stroke="#10b981" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
