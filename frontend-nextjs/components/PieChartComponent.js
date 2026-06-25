"use client";
import React from "react";
// ResponsiveContainer dihapus karena merusak rendering di memori PDF kloningan
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

const COLORS = {
  PENDING: "#f97316",   // orange-500
  APPROVED: "#3b82f6",  // blue-500
  RESOLVED: "#22c55e",  // green-500
  REJECTED: "#ef4444",  // red-500
};

const DEFAULT_COLOR = "#64748b"; // slate-500

export default function PieChartComponent({ data }) {
  return (
    // Menggunakan flex justify-center agar posisi chart murni di tengah, baik di web maupun PDF
    <div className="w-full flex justify-center items-center py-2">
      <PieChart width={480} height={300}>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={5}
          dataKey="value"
        >
          {data.map((entry, index) => {
            const colorKey = entry.name ? entry.name.toUpperCase() : "";
            return (
              <Cell 
                key={`cell-${index}`} 
                fill={COLORS[colorKey] || DEFAULT_COLOR} 
                stroke="#ffffff"
                strokeWidth={2}
              />
            );
          })}
        </Pie>
        <Tooltip 
          contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0" }}
          itemStyle={{ fontWeight: "bold", color: "#1e293b" }}
        />
        <Legend 
          verticalAlign="bottom" 
          height={36} 
          iconType="circle"
          formatter={(value) => (
            <span style={{ color: "#475569" }} className="text-xs font-bold">
              {value}
            </span>
          )}
        />
      </PieChart>
    </div>
  );
}