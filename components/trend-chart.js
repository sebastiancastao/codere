import { formatCompactNumber } from "@/lib/ahrefs";

const WIDTH = 760;
const HEIGHT = 280;
const PADDING = {
  top: 20,
  right: 18,
  bottom: 36,
  left: 18,
};

function getLinePoints(data, key, minValue, maxValue) {
  const innerWidth = WIDTH - PADDING.left - PADDING.right;
  const innerHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const range = maxValue - minValue || 1;

  return data
    .map((item, index) => {
      const x =
        PADDING.left +
        (data.length === 1 ? 0 : (index / (data.length - 1)) * innerWidth);
      const y =
        PADDING.top +
        innerHeight -
        ((item[key] - minValue) / range) * innerHeight;

      return `${x},${y}`;
    })
    .join(" ");
}

export function TrendChart({
  title,
  subtitle,
  data,
  lines,
  formatter = formatCompactNumber,
}) {
  const values = data.flatMap((item) => lines.map((line) => item[line.key]));
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const tickCount = 4;
  const xTickCount = Math.min(6, data.length);
  const xIndices = Array.from({ length: xTickCount }, (_, index) =>
    Math.round((index * (data.length - 1)) / Math.max(xTickCount - 1, 1)),
  );

  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">{title}</p>
          <h2>{subtitle}</h2>
        </div>
        <div className="chart-legend">
          {lines.map((line) => (
            <span key={line.key} className="legend-item">
              <span
                className="legend-swatch"
                style={{ "--swatch": line.color }}
              />
              {line.label}
            </span>
          ))}
        </div>
      </div>
      <div className="chart-frame">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="chart-svg" role="img">
          {Array.from({ length: tickCount }, (_, index) => {
            const y =
              PADDING.top +
              ((HEIGHT - PADDING.top - PADDING.bottom) / (tickCount - 1)) *
                index;
            const value =
              maxValue -
              ((maxValue - minValue) / (tickCount - 1 || 1)) * index;

            return (
              <g key={`tick-${index}`}>
                <line
                  x1={PADDING.left}
                  x2={WIDTH - PADDING.right}
                  y1={y}
                  y2={y}
                  className="chart-grid"
                />
                <text x={WIDTH - PADDING.right} y={y - 6} className="chart-label">
                  {formatter(value)}
                </text>
              </g>
            );
          })}

          {xIndices.map((itemIndex) => {
            const x =
              PADDING.left +
              (data.length === 1
                ? 0
                : (itemIndex / (data.length - 1)) *
                  (WIDTH - PADDING.left - PADDING.right));

            return (
              <text
                key={`x-${itemIndex}`}
                x={x}
                y={HEIGHT - 10}
                className="chart-label chart-label-bottom"
                textAnchor={itemIndex === 0 ? "start" : itemIndex === data.length - 1 ? "end" : "middle"}
              >
                {data[itemIndex].label}
              </text>
            );
          })}

          {lines.map((line) => (
            <polyline
              key={line.key}
              points={getLinePoints(data, line.key, minValue, maxValue)}
              fill="none"
              stroke={line.color}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
      </div>
      <div className="chart-footer">
        {lines.map((line) => {
          const latestValue = data.at(-1)?.[line.key] ?? 0;
          return (
            <div key={`${line.key}-stat`} className="chart-footer-item">
              <span>{line.label}</span>
              <strong>{formatter(latestValue)}</strong>
            </div>
          );
        })}
      </div>
    </section>
  );
}
