import fs from "node:fs";
import path from "node:path";

const PREFERRED_FILE = "www.codere.com.co_perf_2026-06-10_15-23-38.csv";
const START_ROW_INDEX = 3;

const KEY = {
  REFERRING_DOMAINS: "Dominios de referencia",
  ORGANIC_TRAFFIC: "Tráfico orgánico medio",
  ORGANIC_VALUE: "Valor medio del tráfico orgánico",
  ORGANIC_PAGES: "Páginas orgánicas",
  PAID_TRAFFIC: "Tráfico de pago medio",
  CRAWLED_PAGES: "Páginas rastreadas",
  POSITION_1_3: "Posiciones orgánicas: 1–3",
  POSITION_4_10: "Posiciones orgánicas: 4–10",
  POSITION_11_20: "Posiciones orgánicas: 11–20",
  POSITION_21_50: "Posiciones orgánicas: 21–50",
  POSITION_51_PLUS: "Posiciones orgánicas: 51+",
  ENTITY_CODERE: "Entidades orgánicas (tráfico): Codere",
  ENTITY_CODERE_COLOMBIA: "Entidades orgánicas (tráfico): Codere Colombia",
  ENTITY_UFC: "Entidades orgánicas (tráfico): UFC",
  ENTITY_NFL: "Entidades orgánicas (tráfico): NFL",
  ENTITY_COLJUEGOS: "Entidades orgánicas (tráfico): Coljuegos",
  BRAND_OWN: "Tráfico orgánico: Tu marca (Codere Colombia)",
  BRAND_OTHER: "Tráfico orgánico: Otras marcas",
  BRAND_NON: "Tráfico orgánico: Sin marca",
  INTENT_INFORMATIONAL: "Valor medio del tráfico orgánico por intención: Informational",
  INTENT_NAVIGATIONAL: "Valor medio del tráfico orgánico por intención: Navigational",
  INTENT_COMMERCIAL: "Valor medio del tráfico orgánico por intención: Commercial",
  INTENT_TRANSACTIONAL: "Valor medio del tráfico orgánico por intención: Transactional",
  INTENT_BRANDED: "Valor medio del tráfico orgánico por intención: Branded",
  INTENT_LOCAL: "Valor medio del tráfico orgánico por intención: Local",
};

const POSITION_KEYS = [
  KEY.POSITION_1_3,
  KEY.POSITION_4_10,
  KEY.POSITION_11_20,
  KEY.POSITION_21_50,
  KEY.POSITION_51_PLUS,
];

const BRAND_KEYS = [KEY.BRAND_OWN, KEY.BRAND_OTHER, KEY.BRAND_NON];
const ENTITY_KEYS = [
  KEY.ENTITY_CODERE,
  KEY.ENTITY_CODERE_COLOMBIA,
  KEY.ENTITY_UFC,
  KEY.ENTITY_NFL,
  KEY.ENTITY_COLJUEGOS,
];
const INTENT_KEYS = [
  KEY.INTENT_INFORMATIONAL,
  KEY.INTENT_NAVIGATIONAL,
  KEY.INTENT_COMMERCIAL,
  KEY.INTENT_TRANSACTIONAL,
  KEY.INTENT_BRANDED,
  KEY.INTENT_LOCAL,
];

const shortDateFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "short",
});

const longDateFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const compactNumberFormatter = new Intl.NumberFormat("es-CO", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const numberFormatter = new Intl.NumberFormat("es-CO");

function findCsvFile() {
  const root = process.cwd();
  const files = fs.readdirSync(root).filter((fileName) => fileName.endsWith(".csv"));

  if (files.includes(PREFERRED_FILE)) {
    return PREFERRED_FILE;
  }

  const perfFile = files.find((fileName) => fileName.includes("_perf_"));
  if (perfFile) {
    return perfFile;
  }

  return files[0];
}

function parseCsvLine(line) {
  const cells = [];
  let current = "";
  let insideQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];

    if (char === '"') {
      if (insideQuotes && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        insideQuotes = !insideQuotes;
      }
      continue;
    }

    if (char === "," && !insideQuotes) {
      cells.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  cells.push(current.trim());
  return cells;
}

function parseDate(dateString) {
  return new Date(`${dateString}T00:00:00Z`);
}

function formatShortDate(dateString) {
  return shortDateFormatter.format(parseDate(dateString));
}

function formatLongDate(dateString) {
  return longDateFormatter.format(parseDate(dateString));
}

function formatMetricLabel(label) {
  return label
    .replace("Entidades orgánicas (tráfico): ", "")
    .replace("Valor medio del tráfico orgánico por intención: ", "")
    .replace("Tráfico orgánico: ", "")
    .replace("Posiciones orgánicas: ", "");
}

function getDelta(current, previous) {
  const difference = current - previous;
  const ratio = previous === 0 ? null : (difference / previous) * 100;
  return {
    difference,
    ratio,
  };
}

function toBreakdown(record, keys) {
  return keys.map((key) => ({
    label: formatMetricLabel(key),
    value: record.values[key],
  }));
}

function toCompactTrend(records, keys) {
  return records.map((record) => {
    const item = {
      date: record.date,
      label: formatShortDate(record.date),
    };

    keys.forEach((key) => {
      item[key] = record.values[key];
    });

    return item;
  });
}

function createSummaryCards(latest, previous) {
  const cards = [
    {
      label: "Tráfico orgánico medio",
      key: KEY.ORGANIC_TRAFFIC,
      description: "Promedio mensual estimado por Ahrefs.",
    },
    {
      label: "Valor orgánico medio",
      key: KEY.ORGANIC_VALUE,
      description: "Equivalente económico del tráfico orgánico.",
    },
    {
      label: "Dominios de referencia",
      key: KEY.REFERRING_DOMAINS,
      description: "Dominios únicos enlazando al sitio.",
    },
    {
      label: "Páginas orgánicas",
      key: KEY.ORGANIC_PAGES,
      description: "URLs con visibilidad orgánica registrada.",
    },
    {
      label: "Keywords top 10",
      value:
        latest.values[KEY.POSITION_1_3] + latest.values[KEY.POSITION_4_10],
      previousValue:
        previous.values[KEY.POSITION_1_3] + previous.values[KEY.POSITION_4_10],
      description: "Suma de posiciones 1-3 y 4-10.",
    },
    {
      label: "Tráfico sin marca",
      key: KEY.BRAND_NON,
      description: "Visibilidad orgánica no asociada a branded queries.",
    },
  ];

  return cards.map((card) => {
    const current = card.value ?? latest.values[card.key];
    const previousValue = card.previousValue ?? previous.values[card.key];
    return {
      ...card,
      value: current,
      delta: getDelta(current, previousValue),
    };
  });
}

export function formatNumber(value) {
  return numberFormatter.format(value);
}

export function formatCompactNumber(value) {
  return compactNumberFormatter.format(value);
}

export function formatDelta(delta) {
  const signal = delta.difference > 0 ? "+" : "";
  return `${signal}${numberFormatter.format(delta.difference)}`;
}

export function formatPercent(value) {
  return `${value.toFixed(1)}%`;
}

export function loadAhrefsDashboard() {
  const fileName = findCsvFile();

  if (!fileName) {
    throw new Error("No se encontró ningún CSV de Ahrefs en el directorio.");
  }

  const csvPath = path.join(process.cwd(), fileName);
  const raw = fs.readFileSync(csvPath, "utf8").trim();
  const rows = raw
    .split(/\r?\n/)
    .filter(Boolean)
    .map(parseCsvLine);

  const headerRow = rows[0];
  const volumeRow = rows[1];
  const locationRow = rows[2];
  const metricHeaders = headerRow.slice(1);

  const columns = metricHeaders.map((label, index) => ({
    label,
    shortLabel: formatMetricLabel(label),
    volume: volumeRow[index + 1] ?? "",
    location: locationRow[index + 1] ?? "",
  }));

  const records = rows.slice(START_ROW_INDEX).map((cells) => {
    const values = {};

    metricHeaders.forEach((header, index) => {
      const rawValue = cells[index + 1] ?? "0";
      values[header] = Number(rawValue);
    });

    return {
      date: cells[0],
      shortDate: formatShortDate(cells[0]),
      longDate: formatLongDate(cells[0]),
      values,
    };
  });

  const first = records[0];
  const latest = records.at(-1);
  const previous = records.at(-2) ?? latest;

  const top10Latest =
    latest.values[KEY.POSITION_1_3] + latest.values[KEY.POSITION_4_10];

  const top20Latest = top10Latest + latest.values[KEY.POSITION_11_20];
  const totalBrandTraffic = BRAND_KEYS.reduce(
    (sum, key) => sum + latest.values[key],
    0,
  );

  return {
    fileName,
    columns,
    records,
    first,
    latest,
    previous,
    summaryCards: createSummaryCards(latest, previous),
    range: {
      from: first.longDate,
      to: latest.longDate,
      weeks: records.length,
    },
    headlineStats: {
      top10Latest,
      top20Latest,
      brandCoverage:
        totalBrandTraffic === 0
          ? 0
          : (latest.values[KEY.BRAND_OWN] / totalBrandTraffic) * 100,
      trafficGrowth: getDelta(
        latest.values[KEY.ORGANIC_TRAFFIC],
        first.values[KEY.ORGANIC_TRAFFIC],
      ),
    },
    performanceTrend: toCompactTrend(records, [
      KEY.ORGANIC_TRAFFIC,
      KEY.ORGANIC_VALUE,
      KEY.REFERRING_DOMAINS,
    ]),
    brandTrend: toCompactTrend(records, BRAND_KEYS),
    positionBreakdown: toBreakdown(latest, POSITION_KEYS),
    brandBreakdown: toBreakdown(latest, BRAND_KEYS),
    entityBreakdown: toBreakdown(latest, ENTITY_KEYS),
    intentBreakdown: toBreakdown(latest, INTENT_KEYS),
  };
}
