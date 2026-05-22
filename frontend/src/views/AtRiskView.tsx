import { useQuery } from "@tanstack/react-query";
import { fetchView } from "../api";

interface AtRiskRow {
  student_id: string;
  mean_pct: number;
  n_assessments: number;
}

export function AtRiskView() {
  const q = useQuery({ queryKey: ["at-risk"], queryFn: () => fetchView<AtRiskRow[]>("/views/at-risk?threshold=0.4") });

  if (q.isLoading) return <p>Loading…</p>;
  if (q.error) return <p className="text-red-600">{(q.error as Error).message}</p>;
  const rows = q.data!;

  if (rows.length === 0) return <p className="text-slate-600">No students below the 40% threshold.</p>;

  return (
    <table className="w-full text-sm">
      <thead className="bg-slate-100 text-left">
        <tr>
          <th className="px-3 py-2">Student ID</th>
          <th className="px-3 py-2">Mean %</th>
          <th className="px-3 py-2">Assessments</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.student_id} className="border-t">
            <td className="px-3 py-2 font-medium text-slate-800">{r.student_id}</td>
            <td className="px-3 py-2 text-red-700">{(r.mean_pct * 100).toFixed(1)}%</td>
            <td className="px-3 py-2 text-slate-600">{r.n_assessments}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
