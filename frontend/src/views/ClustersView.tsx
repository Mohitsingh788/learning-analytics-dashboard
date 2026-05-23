import { useQuery } from "@tanstack/react-query";
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { fetchView } from "../api";

interface Clusters {
  students: string[];
  labels: number[];
  current: number[];
  velocity: number[];
}

const CLUSTER_COLORS = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6"];

export function ClustersView() {
  const q = useQuery({ queryKey: ["clusters"], queryFn: () => fetchView<Clusters>("/views/clusters?k=4") });

  if (q.isLoading) return <p>Loading…</p>;
  if (q.error) return <p className="text-red-600">{(q.error as Error).message}</p>;
  const { students, labels, current, velocity } = q.data!;

  const grouped: Record<number, { x: number; y: number; student: string }[]> = {};
  students.forEach((s, i) => {
    const cluster = labels[i];
    (grouped[cluster] ||= []).push({
      x: Math.round(current[i] * 1000) / 10,
      y: Math.round(velocity[i] * 1000) / 1000,
      student: s,
    });
  });

  return (
    <div className="space-y-4">
      <div className="h-96 rounded-lg border bg-white p-4 shadow-sm">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart>
            <CartesianGrid />
            <XAxis dataKey="x" name="Current %" unit="%" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} type="number" />
            <YAxis dataKey="y" name="Velocity (slope)" type="number" tickFormatter={(v: number) => v.toFixed(2)} />
            <ZAxis range={[80, 80]} />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} formatter={(v: number, n: string) => [v.toFixed(2), n]} />
            {Object.entries(grouped).map(([cluster, points]) => (
              <Scatter key={cluster} name={`Cluster ${cluster}`} data={points} fill={CLUSTER_COLORS[Number(cluster) % CLUSTER_COLORS.length]} />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <p className="text-sm text-slate-600">
        X = recent mean score percentile. Y = improvement slope across recent assessments. The bottom-left cluster (low current, negative velocity) is the
        intervention priority list.
      </p>
    </div>
  );
}
