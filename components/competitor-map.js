import { formatCompactNumber, formatNumber } from "@/lib/ahrefs";

const WIDTH = 760;
const HEIGHT = 380;
const PADDING = {
  top: 28,
  right: 36,
  bottom: 56,
  left: 54,
};

function projectValue(value, min, max, size, paddingStart, paddingEnd) {
  const safeValue = Math.max(value, 1);
  const safeMin = Math.max(min, 1);
  const safeMax = Math.max(max, safeMin + 1);
  const denominator = Math.log10(safeMax) - Math.log10(safeMin) || 1;
  const ratio = (Math.log10(safeValue) - Math.log10(safeMin)) / denominator;

  return paddingStart + ratio * (size - paddingStart - paddingEnd);
}

function getRadius(value, min, max) {
  if (min === max) {
    return 18;
  }

  const numerator = Math.sqrt(value) - Math.sqrt(min);
  const denominator = Math.sqrt(max) - Math.sqrt(min) || 1;
  return 12 + (numerator / denominator) * 18;
}

export function CompetitorMap({ entries }) {
  const trafficValues = entries.map((entry) => entry.currentTraffic);
  const valueValues = entries.map((entry) => entry.currentTrafficValue);
  const pageValues = entries.map((entry) => entry.currentPages);

  const minTraffic = Math.min(...trafficValues);
  const maxTraffic = Math.max(...trafficValues);
  const minValue = Math.min(...valueValues);
  const maxValue = Math.max(...valueValues);
  const minPages = Math.min(...pageValues);
  const maxPages = Math.max(...pageValues);

  const xTicks = [minTraffic, maxTraffic, ...trafficValues]
    .filter((value, index, values) => values.indexOf(value) === index)
    .sort((left, right) => left - right);
  const yTicks = [minValue, maxValue, ...valueValues]
    .filter((value, index, values) => values.indexOf(value) === index)
    .sort((left, right) => left - right);

  return (
    <section className="panel competitor-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Competitor map</p>
          <h2>Mapa orgánico por tráfico y valor</h2>
        </div>
        <span className="panel-kicker">Subdominios · log scale</span>
      </div>

      <div className="competitor-note">
        Cada burbuja representa un dominio. El eje X muestra tráfico actual,
        el eje Y muestra valor actual y el tamaño de la burbuja representa
        páginas orgánicas activas.
      </div>

      <div className="chart-frame">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="chart-svg" role="img">
          <line
            x1={PADDING.left}
            x2={PADDING.left}
            y1={PADDING.top}
            y2={HEIGHT - PADDING.bottom}
            className="chart-grid"
          />
          <line
            x1={PADDING.left}
            x2={WIDTH - PADDING.right}
            y1={HEIGHT - PADDING.bottom}
            y2={HEIGHT - PADDING.bottom}
            className="chart-grid"
          />

          {xTicks.map((tick) => {
            const x = projectValue(
              tick,
              minTraffic,
              maxTraffic,
              WIDTH,
              PADDING.left,
              PADDING.right,
            );

            return (
              <g key={`x-${tick}`}>
                <line
                  x1={x}
                  x2={x}
                  y1={PADDING.top}
                  y2={HEIGHT - PADDING.bottom}
                  className="chart-grid chart-grid-soft"
                />
                <text x={x} y={HEIGHT - 20} className="chart-label" textAnchor="middle">
                  {formatCompactNumber(tick)}
                </text>
              </g>
            );
          })}

          {yTicks.map((tick) => {
            const y =
              HEIGHT -
              projectValue(
                tick,
                minValue,
                maxValue,
                HEIGHT,
                PADDING.bottom,
                PADDING.top,
              );

            return (
              <g key={`y-${tick}`}>
                <line
                  x1={PADDING.left}
                  x2={WIDTH - PADDING.right}
                  y1={y}
                  y2={y}
                  className="chart-grid chart-grid-soft"
                />
                <text x={12} y={y + 4} className="chart-label">
                  {formatCompactNumber(tick)}
                </text>
              </g>
            );
          })}

          {entries.map((entry) => {
            const x = projectValue(
              entry.currentTraffic,
              minTraffic,
              maxTraffic,
              WIDTH,
              PADDING.left,
              PADDING.right,
            );
            const y =
              HEIGHT -
              projectValue(
                entry.currentTrafficValue,
                minValue,
                maxValue,
                HEIGHT,
                PADDING.bottom,
                PADDING.top,
              );
            const radius = getRadius(entry.currentPages, minPages, maxPages);

            return (
              <g key={entry.competitor}>
                <circle
                  cx={x}
                  cy={y}
                  r={radius}
                  className={
                    entry.isCodere ? "competitor-bubble is-primary" : "competitor-bubble"
                  }
                />
                <text x={x} y={y - radius - 10} className="competitor-label" textAnchor="middle">
                  {entry.competitor}
                </text>
                <text x={x} y={y + 4} className="competitor-value" textAnchor="middle">
                  {formatNumber(entry.currentPages)}
                </text>
              </g>
            );
          })}

          <text
            x={(WIDTH + PADDING.left - PADDING.right) / 2}
            y={HEIGHT - 4}
            className="chart-label axis-label"
            textAnchor="middle"
          >
            Tráfico orgánico actual
          </text>
          <text
            x={16}
            y={(HEIGHT + PADDING.top - PADDING.bottom) / 2}
            className="chart-label axis-label"
            transform={`rotate(-90, 16, ${(HEIGHT + PADDING.top - PADDING.bottom) / 2})`}
            textAnchor="middle"
          >
            Valor orgánico actual
          </text>
        </svg>
      </div>
    </section>
  );
}
