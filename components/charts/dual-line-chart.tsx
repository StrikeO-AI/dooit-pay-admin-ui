export type LineSeries = {
  data: number[];
  color: string;
  strokeWidth?: number;
};

/** Generic multi-series line chart with horizontal grid lines and an optional dashed threshold. */
export function DualLineChart({
  series,
  width = 760,
  height = 170,
  gridLines = 4,
  thresholdValue,
  markLastPoint = true,
  className,
}: {
  series: LineSeries[];
  width?: number;
  height?: number;
  gridLines?: number;
  /** Draws a dashed reference line at this data value (uses the first series' scale). */
  thresholdValue?: number;
  markLastPoint?: boolean;
  className?: string;
}) {
  const allValues = series.flatMap((s) => s.data);
  const min = Math.min(...allValues, thresholdValue ?? Infinity);
  const max = Math.max(...allValues, thresholdValue ?? -Infinity);
  const range = max - min || 1;
  const pad = 4;

  const toPoints = (data: number[]) => {
    const step = (width - pad * 2) / (data.length - 1);
    return data.map((value, i) => {
      const x = pad + i * step;
      const y = pad + (1 - (value - min) / range) * (height - pad * 2);
      return { x, y };
    });
  };

  const toPolyline = (data: number[]) =>
    toPoints(data)
      .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");

  const thresholdY =
    thresholdValue !== undefined
      ? pad + (1 - (thresholdValue - min) / range) * (height - pad * 2)
      : null;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      className={className}
    >
      {Array.from({ length: gridLines }).map((_, i) => {
        const y = (height / gridLines) * (i + 1);
        return (
          <line
            key={i}
            x1={0}
            y1={y}
            x2={width}
            y2={y}
            stroke="var(--slate-100)"
            strokeWidth={1}
          />
        );
      })}
      {thresholdY !== null && (
        <line
          x1={0}
          y1={thresholdY}
          x2={width}
          y2={thresholdY}
          stroke="var(--slate-300)"
          strokeWidth={1}
          strokeDasharray="5 5"
        />
      )}
      {series.map((s, i) => {
        const pts = toPoints(s.data);
        const last = pts[pts.length - 1];
        return (
          <g key={i}>
            <polyline
              points={toPolyline(s.data)}
              fill="none"
              stroke={s.color}
              strokeWidth={s.strokeWidth ?? 2}
              strokeLinejoin="round"
            />
            {markLastPoint && last && <circle cx={last.x} cy={last.y} r={4} fill={s.color} />}
          </g>
        );
      })}
    </svg>
  );
}
