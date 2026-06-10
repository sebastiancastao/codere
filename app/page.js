import Image from "next/image";
import { CompetitorMap } from "@/components/competitor-map";
import { CompetitorTable } from "@/components/competitor-table";
import { HistoryTable } from "@/components/history-table";
import { ShareBars } from "@/components/share-bars";
import { TrendChart } from "@/components/trend-chart";
import {
  formatDelta,
  formatNumber,
  formatPercent,
  loadAhrefsDashboard,
} from "@/lib/ahrefs";

export const dynamic = "force-dynamic";

function StatCard({ label, value, delta, description }) {
  const changeClass =
    delta.difference > 0
      ? "delta-positive"
      : delta.difference < 0
        ? "delta-negative"
        : "delta-neutral";

  return (
    <article className="stat-card">
      <p>{label}</p>
      <strong>{formatNumber(value)}</strong>
      <span className={`delta-pill ${changeClass}`}>
        {formatDelta(delta)}
        {delta.ratio !== null ? ` · ${formatPercent(delta.ratio)}` : ""}
      </span>
      <small>{description}</small>
    </article>
  );
}

export default function HomePage() {
  const dashboard = loadAhrefsDashboard();
  const {
    range,
    latest,
    summaryCards,
    headlineStats,
    performanceTrend,
    brandTrend,
    positionBreakdown,
    brandBreakdown,
    entityBreakdown,
    intentBreakdown,
    competitors,
    columns,
    records,
  } = dashboard;

  return (
    <main className="page-shell">
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-brand">
            <div className="hero-brandmark">
              <Image
                src="/seolab-logo.png"
                alt="SeoLab"
                width={180}
                height={90}
                priority
              />
            </div>
            <span className="hero-brand-label">SeoLab report view</span>
          </div>
          <p className="eyebrow">Next.js · Ahrefs export</p>
          <h1>Codere Colombia SEO performance dashboard</h1>
          <p className="hero-text">
            Lectura directa del CSV para revisar evolución orgánica, mezcla de
            marca, valor por intención, distribución de rankings y benchmark
            competitivo.
          </p>
        </div>
        <div className="hero-meta">
          <div>
            <span>Cobertura</span>
            <strong>
              {range.from} a {range.to}
            </strong>
          </div>
          <div>
            <span>Última medición</span>
            <strong>{latest.longDate}</strong>
          </div>
        </div>
      </section>

      <section className="fact-strip">
        <article>
          <span>Top 10</span>
          <strong>{formatNumber(headlineStats.top10Latest)}</strong>
          <p>Keywords en posiciones 1-10 en la última semana.</p>
        </article>
        <article>
          <span>Top 20</span>
          <strong>{formatNumber(headlineStats.top20Latest)}</strong>
          <p>Keywords acumuladas dentro del top 20.</p>
        </article>
        <article>
          <span>Share de marca propia</span>
          <strong>{formatPercent(headlineStats.brandCoverage)}</strong>
          <p>Participación de branded Codere Colombia sobre el split de marca.</p>
        </article>
        <article>
          <span>Crecimiento del tráfico</span>
          <strong>{formatDelta(headlineStats.trafficGrowth)}</strong>
          <p>Comparado con la primera semana incluida en el CSV.</p>
        </article>
      </section>

      <section className="stats-grid">
        {summaryCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </section>

      {competitors ? (
        <section className="two-column">
          <CompetitorMap entries={competitors.entries} />
          <CompetitorTable
            summary={competitors.summary}
            entries={competitors.entries}
          />
        </section>
      ) : null}

      <section className="two-column">
        <TrendChart
          title="Tendencia principal"
          subtitle="Tráfico, valor orgánico y dominios de referencia"
          data={performanceTrend}
          lines={[
            {
              key: "Tráfico orgánico medio",
              label: "Tráfico orgánico",
              color: "var(--coral)",
            },
            {
              key: "Valor medio del tráfico orgánico",
              label: "Valor orgánico",
              color: "var(--gold)",
            },
            {
              key: "Dominios de referencia",
              label: "Referring domains",
              color: "var(--teal)",
            },
          ]}
        />
        <TrendChart
          title="Mix de marca"
          subtitle="Tu marca, otras marcas y tráfico sin marca"
          data={brandTrend}
          lines={[
            {
              key: "Tráfico orgánico: Tu marca (Codere Colombia)",
              label: "Tu marca",
              color: "var(--teal)",
            },
            {
              key: "Tráfico orgánico: Otras marcas",
              label: "Otras marcas",
              color: "var(--gold)",
            },
            {
              key: "Tráfico orgánico: Sin marca",
              label: "Sin marca",
              color: "var(--ink)",
            },
          ]}
        />
      </section>

      <section className="three-column">
        <ShareBars
          title="Último corte"
          subtitle="Distribución de posiciones orgánicas"
          items={positionBreakdown}
          accent="linear-gradient(90deg, var(--teal), var(--coral))"
        />
        <ShareBars
          title="Entidades"
          subtitle="Tráfico orgánico por entidad"
          items={entityBreakdown}
          accent="linear-gradient(90deg, var(--gold), #ff8c55)"
        />
        <ShareBars
          title="Valor por intención"
          subtitle="Aporte relativo por tipo de búsqueda"
          items={intentBreakdown}
          accent="linear-gradient(90deg, var(--ink), var(--teal))"
        />
      </section>

      <section className="single-column">
        <ShareBars
          title="Composición actual"
          subtitle="Split de tráfico orgánico por marca"
          items={brandBreakdown}
          accent="linear-gradient(90deg, var(--coral), var(--gold))"
        />
      </section>

      <HistoryTable columns={columns} records={records} />
    </main>
  );
}
