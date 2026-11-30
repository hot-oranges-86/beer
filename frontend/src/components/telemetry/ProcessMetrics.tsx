<<<<<<< Updated upstream
export function ProcessMetrics() {
  // Miejsce na wykres CO₂, VDK, cukru, etanolu i temperatury z wyników backendu.
  return null
=======
import { useState } from "react";
import Plot from "react-plotly.js";
import type {
  FermentationPoint,
  SimulationResult,
} from "../../types/process";

const metrics = [
  { key: "co2", label: "CO₂", unit: "L", color: "#d97706" },
  { key: "vdk", label: "VDK", unit: "ppm", color: "#8b5cf6" },
  { key: "sugar", label: "Cukier", unit: "g/L", color: "#16a34a" },
  { key: "ethanol", label: "Etanol", unit: "g/L", color: "#2563eb" },
] as const;

type MetricKey = (typeof metrics)[number]["key"];

interface ProcessMetricsProps {
  simulation: SimulationResult | null;
}

function latestValue(
  points: FermentationPoint[],
  key: MetricKey,
): number | null {
  const point = points.at(-1);
  return point ? point[key] : null;
}

export function ProcessMetrics({ simulation }: ProcessMetricsProps) {
  const [activeMetric, setActiveMetric] = useState<MetricKey>("co2");
  const points = simulation?.fermentation ?? [];
  const metric = metrics.find((item) => item.key === activeMetric) ?? metrics[0];
  const lastTime = points.at(-1)?.time;

  return (
    <section className="min-w-0 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
            Dane z modelu
          </p>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-stone-900 sm:text-2xl">
            Przebieg fermentacji
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Zmiany parametrów brzeczki w czasie
          </p>
        </div>
        {simulation && (
          <div className="flex items-center gap-2 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Symulacja gotowa
          </div>
        )}
      </div>

      {simulation ? (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {metrics.map((item) => (
              <div
                className="rounded-2xl bg-stone-50 px-4 py-3.5"
                key={item.key}
              >
                <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}
                </div>
                <p className="mt-2 font-mono text-xl font-semibold tracking-tight text-stone-900">
                  {latestValue(points, item.key)?.toFixed(2) ?? "—"}
                  <span className="ml-1 text-xs font-normal text-stone-400">
                    {item.unit}
                  </span>
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div
              aria-label="Wybierz parametr wykresu"
              className="flex flex-wrap gap-1.5 rounded-xl bg-stone-100 p-1"
              role="group"
            >
              {metrics.map((item) => (
                <button
                  aria-pressed={activeMetric === item.key}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    activeMetric === item.key
                      ? "bg-white text-stone-900 shadow-sm"
                      : "text-stone-500 hover:text-stone-800"
                  }`}
                  key={item.key}
                  onClick={() => setActiveMetric(item.key)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-stone-400">
              {points.length} punktów · {lastTime?.toFixed(0) ?? "—"} h
            </span>
          </div>

          <div className="mt-3 h-[340px] w-full sm:h-[420px]">
            <Plot
              className="h-full w-full"
              config={{
                displaylogo: false,
                displayModeBar: false,
                responsive: true,
              }}
              data={[
                {
                  x: points.map((point) => point.time),
                  y: points.map((point) => point[activeMetric]),
                  type: "scatter",
                  mode: "lines",
                  name: metric.label,
                  line: { color: metric.color, width: 3, shape: "spline" },
                  fill: "tozeroy",
                  fillcolor: `${metric.color}14`,
                  hovertemplate: `%{y:.2f} ${metric.unit}<extra>${metric.label}</extra>`,
                },
              ]}
              layout={{
                autosize: true,
                height: 420,
                margin: { l: 54, r: 20, t: 18, b: 48 },
                paper_bgcolor: "rgba(0,0,0,0)",
                plot_bgcolor: "rgba(0,0,0,0)",
                font: {
                  family: "Inter, ui-sans-serif, system-ui, sans-serif",
                  color: "#78716c",
                  size: 11,
                },
                hoverlabel: {
                  bgcolor: "#1c1917",
                  bordercolor: "#1c1917",
                  font: { color: "#fff" },
                },
                xaxis: {
                  title: { text: "Czas fermentacji (h)", standoff: 12 },
                  gridcolor: "#f1f0ee",
                  linecolor: "#e7e5e4",
                  tickcolor: "#e7e5e4",
                  zeroline: false,
                  fixedrange: true,
                },
                yaxis: {
                  title: { text: `${metric.label} (${metric.unit})`, standoff: 10 },
                  gridcolor: "#f1f0ee",
                  linecolor: "#e7e5e4",
                  tickcolor: "#e7e5e4",
                  zeroline: false,
                  rangemode: activeMetric === "sugar" ? "tozero" : "normal",
                  fixedrange: true,
                },
                showlegend: false,
              }}
              useResizeHandler
            />
          </div>
        </>
      ) : (
        <div className="mt-8 flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-stone-200 bg-stone-50/70 px-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <svg
              aria-hidden="true"
              className="h-7 w-7"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M4 19V5m0 14h16M8 15l3-4 3 2 5-7"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
          </span>
          <h3 className="mt-5 text-base font-semibold text-stone-800">
            Wykres czeka na pierwszą warkę
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-stone-500">
            Wybierz rodzaj piwa i uruchom symulację, aby zobaczyć przebieg CO₂,
            VDK, cukru oraz etanolu.
          </p>
        </div>
      )}
    </section>
  );
>>>>>>> Stashed changes
}
