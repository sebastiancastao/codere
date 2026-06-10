import { formatNumber, formatPercent } from "@/lib/ahrefs";

export function ShareBars({ title, subtitle, items, accent = "var(--ink)" }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const max = Math.max(...items.map((item) => item.value), 0);

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">{title}</p>
          <h2>{subtitle}</h2>
        </div>
        <span className="panel-kicker">{formatNumber(total)} total</span>
      </div>

      <div className="bar-list">
        {items.map((item) => {
          const share = total === 0 ? 0 : (item.value / total) * 100;
          const width = max === 0 ? 0 : (item.value / max) * 100;

          return (
            <article key={item.label} className="bar-row">
              <div className="bar-copy">
                <div>
                  <strong>{item.label}</strong>
                  <span>{formatPercent(share)}</span>
                </div>
                <b>{formatNumber(item.value)}</b>
              </div>
              <div className="bar-track">
                <span
                  className="bar-fill"
                  style={{
                    width: `${width}%`,
                    "--bar-accent": accent,
                  }}
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
