import { formatDelta, formatNumber, formatPercent } from "@/lib/ahrefs";

function getChangeClass(value) {
  if (value > 0) {
    return "comp-delta comp-delta-positive";
  }

  if (value < 0) {
    return "comp-delta comp-delta-negative";
  }

  return "comp-delta comp-delta-neutral";
}

export function CompetitorTable({ summary, entries }) {
  return (
    <section className="panel competitor-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Competitive snapshot</p>
          <h2>Posición de Codere frente al mercado</h2>
        </div>
        <span className="panel-kicker">{entries.length} dominios</span>
      </div>

      <div className="competitor-chip-grid">
        <article className="competitor-chip">
          <span>Rank actual</span>
          <strong>#{summary.codere.rank}</strong>
          <small>{summary.codere.competitor}</small>
        </article>
        <article className="competitor-chip">
          <span>Share de tráfico</span>
          <strong>{formatPercent(summary.codereShare)}</strong>
          <small>sobre el set incluido</small>
        </article>
        <article className="competitor-chip">
          <span>Líder por tráfico</span>
          <strong>{summary.leader.competitor}</strong>
          <small>{formatNumber(summary.leader.currentTraffic)} visitas estimadas</small>
        </article>
        <article className="competitor-chip">
          <span>Mayor crecimiento</span>
          <strong>{summary.fastestGrowth.competitor}</strong>
          <small>{formatDelta({ difference: summary.fastestGrowth.trafficChange })}</small>
        </article>
      </div>

      <div className="competitor-summary-copy">
        Codere registra {formatNumber(summary.codere.currentTraffic)} de tráfico
        orgánico actual y queda a {formatNumber(summary.leaderGap)} del líder
        en este corte. La brecha de valor orgánico frente al líder es de{" "}
        {formatNumber(summary.valueGap)}.
      </div>

      <div className="competitor-table-wrap">
        <table className="competitor-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Competidor</th>
              <th>Tráfico actual</th>
              <th>Var.</th>
              <th>Valor actual</th>
              <th>Páginas</th>
              <th>Share</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr
                key={entry.competitor}
                className={entry.isCodere ? "competitor-row is-highlight" : "competitor-row"}
              >
                <td>#{entry.rank}</td>
                <td>
                  <div className="competitor-name">
                    <strong>{entry.competitor}</strong>
                    <span>{entry.mode}</span>
                  </div>
                </td>
                <td>{formatNumber(entry.currentTraffic)}</td>
                <td>
                  <span className={getChangeClass(entry.trafficChange)}>
                    {formatDelta({ difference: entry.trafficChange })}
                  </span>
                </td>
                <td>{formatNumber(entry.currentTrafficValue)}</td>
                <td>{formatNumber(entry.currentPages)}</td>
                <td>{formatPercent(entry.trafficShare)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
