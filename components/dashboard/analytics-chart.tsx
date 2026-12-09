"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/ui";
import type {
  CompletionSeriesPoint,
  TaskDistributionPoint,
  WeeklyProductivityPoint,
} from "@/types";
import { BarChart3 } from "lucide-react";

const DISTRIBUTION_FALLBACK_COLORS: Record<string, string> = {
  todo: "#64748B",
  pending: "#F59E0B",
  in_progress: "#0EA5E9",
  completed: "#16A34A",
};

export function CompletionOverviewChart({
  data,
}: {
  data: CompletionSeriesPoint[];
}) {
  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={<BarChart3 className="h-5 w-5" />}
        title="No completion telemetry yet"
        description="Task completion and pending trend points will appear once workspace tasks are tracked."
      />
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              borderRadius: "12px",
              fontSize: "12px",
              color: "var(--main-text)",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Line
            type="monotone"
            dataKey="completed"
            name="Completed"
            stroke="#16A34A"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: "#16A34A" }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="pending"
            name="Pending"
            stroke="#635BFF"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: "#635BFF" }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TaskDistributionChart({
  data,
}: {
  data: TaskDistributionPoint[];
}) {
  const total = data?.reduce((sum, item) => sum + item.value, 0) ?? 0;

  if (!data || data.length === 0 || total === 0) {
    return (
      <EmptyState
        icon={<BarChart3 className="h-5 w-5" />}
        title="No task distribution data"
        description="Create tasks across Pending, In Progress, and Completed statuses to view distribution."
      />
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={58}
            outerRadius={86}
            paddingAngle={3}
          >
            {data.map((entry, idx) => (
              <Cell
                key={`${entry.status}-${idx}`}
                fill={
                  entry.color ||
                  DISTRIBUTION_FALLBACK_COLORS[entry.status] ||
                  "#635BFF"
                }
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              borderRadius: "12px",
              fontSize: "12px",
              color: "var(--main-text)",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyProductivityChart({
  data,
}: {
  data: WeeklyProductivityPoint[];
}) {
  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={<BarChart3 className="h-5 w-5" />}
        title="No weekly productivity data"
        description="Daily completed task counts will appear here once tasks are completed."
      />
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="rgba(148, 163, 184, 0.2)"
          />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(99, 91, 255, 0.08)" }}
            contentStyle={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              borderRadius: "12px",
              fontSize: "12px",
              color: "var(--main-text)",
            }}
          />
          <Bar
            dataKey="completed"
            name="Completed Tasks"
            fill="#635BFF"
            radius={[6, 6, 0, 0]}
            maxBarSize={38}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
