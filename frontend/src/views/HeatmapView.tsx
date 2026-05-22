import { useQuery } from "@tanstack/react-query";
import { fetchView } from "../api";

interface Heatmap {
  students: string[];
  topics: string[];
  matrix: (number | null)[][];
}

export function HeatmapView() {
  const q = useQuery({ queryKey: ["heatmap"], queryFn: () => fetchView<Heatmap>("/views/heatmap") });

  if (q.isLoading) return <p>Loading…</p>;
  if (q.error) return <p className="text-red-600">{(q.error as Error).message}</p>;
  const { students, topics, matrix } = q.data!;

  return (
    <div className="overflow-x-auto">
      <table className="text-sm">
        <thead>
          <tr>
            <th className="sticky left-0 bg-white px-3 py-2 text-left">Student</th>
            {topics.map((t) => (
              <th key={t} className="px-3 py-2 text-left">{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map((s, i) => (
            <tr key={s}>
              <td className="sticky left-0 bg-white px-3 py-2 font-medium">{s}</td>
              {matrix[i].map((v, j) => (
                <td
                  key={j}
                  className="px-3 py-2"
                  style={{ background: cellColor(v) }}
                  title={v == null ? "no data" : `${(v * 100).toFixed(1)}%`}
                >
                  {v == null ? "—" : `${(v * 100).toFixed(0)}%`}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function cellColor(v: number | null): string {
  if (v == null) return "#f1f5f9";
  // green at 1.0 → red at 0.0
  const hue = Math.round(v * 120);
  return `hsl(${hue}, 70%, 80%)`;
}
