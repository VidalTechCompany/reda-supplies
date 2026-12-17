"use client";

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

  // CSS variable references for theme-aware colors
  const chartColors = [
    "var(--color-reda-accent)",
    "var(--color-reda-growth)",
    "var(--color-muted-foreground)",
    "var(--color-foreground)",
    "var(--color-border)",
  ];
  const gridStroke = "var(--color-border)";
  const tickColor = "var(--color-muted-foreground)";
  const barFill = "var(--color-reda-growth)";
  const tooltipStyle = {
    background: "var(--color-popover)",
    border: `1px solid var(--color-border)`,
    borderRadius: 4,
    fontSize: 12,
    color: "var(--color-popover-foreground)",
  } as const;
  const cursorFill = "var(--color-secondary)";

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
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: cursorFill }} />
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
                  <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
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