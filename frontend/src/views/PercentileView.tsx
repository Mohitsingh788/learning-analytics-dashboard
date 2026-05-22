import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { fetchView } from "../api";

interface Percentiles {
  bands: string[];
  counts: number[];
}

export function PercentileView() {
  const q = useQuery({ queryKey: ["percentiles"], queryFn: () => fetchView<Percentiles>("/views/percentiles") });

  if (q.isLoading) return <p>Loading…</p>;
  if (q.error) return <p className="text-red-600">{(q.error as Error).message}</p>;
  const data = q.data!.bands.map((b, i) => ({ band: b, count: q.data!.counts[i] }));

  return (
    <div className="h-80 rounded-lg border bg-white p-4 shadow-sm">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="band" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#6366f1" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
