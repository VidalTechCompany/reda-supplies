"use client";

import { useTheme } from "next-themes";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function ReportsCharts({
  categoryData,
  statusData,
}: {
  categoryData: { name: string; value: number }[];
  statusData: { name: string; value: number }[];
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const COLORS = isDark
    ? ["#83C629", "#477A35", "#A9B8AC", "#DCE9D8", "#35453A"]
    : ["#193B18", "#477A35", "#83C629", "#263326", "#A9B8AC"];
  const gridStroke = isDark ? "#35453A" : "#E1E6DF";
  const tickColor = isDark ? "#A9B8AC" : "#68736B";
  const barFill = isDark ? "#83C629" : "#477A35";
  const tooltipStyle = {
    background: isDark ? "#202E25" : "#FFFFFF",
    border: `1px solid ${gridStroke}`,
    borderRadius: 4,
    fontSize: 12,
    color: isDark ? "#E8EFE8" : "#263326",
  } as const;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="admin-panel p-4">
        <h2 className="text-sm font-semibold">Products by category</h2>
        <div className="mt-3 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: tickColor }}
                interval={0}
                angle={-20}
                textAnchor="end"
                height={48}
              />
              <YAxis tick={{ fontSize: 10, fill: tickColor }} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: isDark ? "#2C3A30" : "#F0F3EE" }} />
              <Bar dataKey="value" fill={barFill} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="admin-panel p-4">
        <h2 className="text-sm font-semibold">Enquiries by status</h2>
        <div className="mt-3 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                innerRadius="45%"
                outerRadius="80%"
                paddingAngle={2}
              >
                {statusData.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11, color: tickColor }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}