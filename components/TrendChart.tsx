"use client";

import type { TrendPoint } from "@/lib/data";

/**
 * Hand-rolled SVG line chart: one game's ranking position across the 7 days.
 * Y axis is inverted (position 1 on top). Unranked days break the line.
 */
export default function TrendChart({ points }: { points: TrendPoint[] }) {
  const width = 640;
  const height = 240;
  const pad = { top: 16, right: 16, bottom: 28, left: 34 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const maxPos = 20;

  const x = (i: number) =>
    pad.left + (points.length === 1 ? 0 : (i / (points.length - 1)) * innerW);
  const y = (pos: number) => pad.top + ((pos - 1) / (maxPos - 1)) * innerH;

  // Split into contiguous ranked segments so unranked days render as gaps.
  const segments: Array<Array<{ i: number; pos: number }>> = [];
  let current: Array<{ i: number; pos: number }> = [];
  points.forEach((p, i) => {
    if (p.position === null) {
      if (current.length) segments.push(current);
      current = [];
    } else {
      current.push({ i, pos: p.position });
    }
  });
  if (current.length) segments.push(current);

  const yTicks = [1, 5, 10, 15, 20];

  return (
    <svg
      data-testid="trend-chart"
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      role="img"
      aria-label="Position trend over 7 days"
    >
      {yTicks.map((t) => (
        <g key={t}>
          <line
            x1={pad.left}
            x2={width - pad.right}
            y1={y(t)}
            y2={y(t)}
            stroke="#1e293b"
            strokeWidth={1}
          />
          <text
            x={pad.left - 8}
            y={y(t) + 4}
            textAnchor="end"
            fontSize={11}
            fill="#64748b"
          >
            #{t}
          </text>
        </g>
      ))}

      {points.map((p, i) => (
        <text
          key={p.date}
          x={x(i)}
          y={height - 8}
          textAnchor="middle"
          fontSize={10}
          fill="#64748b"
        >
          {p.date.slice(5)}
        </text>
      ))}

      {segments.map((seg, sIdx) => (
        <polyline
          key={sIdx}
          fill="none"
          stroke="#34d399"
          strokeWidth={2}
          points={seg.map((p) => `${x(p.i)},${y(p.pos)}`).join(" ")}
        />
      ))}

      {points.map(
        (p, i) =>
          p.position !== null && (
            <g key={p.date}>
              <circle cx={x(i)} cy={y(p.position)} r={4} fill="#34d399" />
              <text
                x={x(i)}
                y={y(p.position) - 9}
                textAnchor="middle"
                fontSize={10}
                fill="#94a3b8"
              >
                #{p.position}
              </text>
            </g>
          )
      )}

      {points.map(
        (p, i) =>
          p.position === null && (
            <text
              key={p.date}
              x={x(i)}
              y={pad.top + innerH / 2}
              textAnchor="middle"
              fontSize={10}
              fill="#475569"
            >
              —
            </text>
          )
      )}
    </svg>
  );
}
