/** Generic inline bar chart (e.g. per-hour webhook failures, error rate by channel). */
export function BarSpark({
  data,
  colorFor,
  width = 720,
  height = 90,
  barGap = 6,
  className,
}: {
  data: number[];
  colorFor: (value: number, index: number) => string;
  width?: number;
  height?: number;
  barGap?: number;
  className?: string;
}) {
  const max = Math.max(...data, 1);
  const barWidth = (width - barGap * (data.length - 1)) / data.length;
  const baseline = height - 1;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      className={className}
    >
      <line x1={0} y1={baseline} x2={width} y2={baseline} stroke="var(--slate-200)" strokeWidth={1} />
      {data.map((value, i) => {
        const barHeight = Math.max(2, (value / max) * (height - 12));
        const x = i * (barWidth + barGap);
        const y = baseline - barHeight;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={barWidth}
            height={barHeight}
            rx={2}
            fill={colorFor(value, i)}
          />
        );
      })}
    </svg>
  );
}
