import { formatNumber } from "@/lib/ahrefs";

export function HistoryTable({ columns, records }) {
  return (
    <section className="panel table-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Serie completa</p>
          <h2>Histórico semanal del export de Ahrefs</h2>
        </div>
        <span className="panel-kicker">{records.length} semanas</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              {columns.map((column) => (
                <th key={column.label}>{column.shortLabel}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.date}>
                <td>{record.longDate}</td>
                {columns.map((column) => (
                  <td key={`${record.date}-${column.label}`}>
                    {formatNumber(record.values[column.label])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
