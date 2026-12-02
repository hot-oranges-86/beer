import { lazy, Suspense, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import type { SimulationResult } from '../../types/process';

const Plot = lazy(() => import('react-plotly.js'));

const metrics = [
  { key: 'co2', label: 'CO₂', unit: 'L', colorToken: '--chart-1' },
  { key: 'vdk', label: 'VDK', unit: 'ppm', colorToken: '--chart-2' },
  { key: 'sugar', label: 'Cukier', unit: 'g/L', colorToken: '--chart-3' },
  { key: 'ethanol', label: 'Etanol', unit: 'g/L', colorToken: '--chart-4' },
  { key: 'temperature', label: 'Temperatura', unit: '°C', colorToken: '--chart-5' },
] as const;

type MetricKey = (typeof metrics)[number]['key'];

interface ChartPoint {
  time: number;
  value: number;
}

interface ProcessMetricsProps {
  simulation: SimulationResult | null;
}

function getThemeColor(token: string): string {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(token)
    .trim();
}

function getMetricPoints(
  simulation: SimulationResult,
  key: MetricKey,
): ChartPoint[] {
  if (key === 'temperature') {
    return simulation.control.map(({ time, temperature }) => ({
      time,
      value: temperature,
    }));
  }

  return simulation.fermentation.map((point) => ({
    time: point.time,
    value: point[key],
  }));
}

export function ProcessMetrics({ simulation }: ProcessMetricsProps) {
  const { isDarkMode } = useTheme();
  const [activeMetric, setActiveMetric] = useState<MetricKey>('co2');
  const metric = metrics.find((item) => item.key === activeMetric) ?? metrics[0];
  const points = simulation ? getMetricPoints(simulation, activeMetric) : [];
  const lastTime = points.at(-1)?.time;
  const metricColor = getThemeColor(metric.colorToken);
  const chartLabelColor = getThemeColor('--chart-label');
  const chartGridColor = getThemeColor('--chart-grid');
  const chartAxisColor = getThemeColor('--chart-axis');
  const chartHoverColor = getThemeColor('--chart-hover');
  const chartHoverForeground = getThemeColor('--chart-hover-foreground');

  return (
    <section className="panel-surface min-w-0 p-5 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Wyniki warki
          </p>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Przebieg fermentacji
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Zmiany parametrów brzeczki w czasie
          </p>
        </div>
        {simulation && (
          <div className="flex items-center gap-2 self-start rounded-full border border-success-border bg-success-surface px-3 py-1.5 text-xs font-semibold text-success-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Symulacja gotowa
          </div>
        )}
      </div>

      {simulation ? (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
            {metrics.map((item) => (
              <div
                className="rounded-2xl bg-muted px-4 py-3.5"
                key={item.key}
              >
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: getThemeColor(item.colorToken) }}
                  />
                  {item.label}
                </div>
                <p className="mt-2 font-mono text-xl font-semibold tracking-tight text-foreground">
                  {getMetricPoints(simulation, item.key)
                    .at(-1)
                    ?.value.toFixed(2) ?? '—'}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">
                    {item.unit}
                  </span>
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div
              aria-label="Wybierz parametr wykresu"
              className="flex flex-wrap gap-1.5 rounded-xl bg-secondary p-1"
              role="group"
            >
              {metrics.map((item) => (
                <button
                  aria-pressed={activeMetric === item.key}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    activeMetric === item.key
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                  key={item.key}
                  onClick={() => setActiveMetric(item.key)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {points.length} punktów · {lastTime?.toFixed(0) ?? '—'} h
            </span>
          </div>

          <div className="mt-3 h-[300px] w-full sm:h-[360px] xl:h-[420px]">
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  Ładowanie wykresu…
                </div>
              }
            >
              <Plot
                className="h-full w-full"
                key={isDarkMode ? 'dark' : 'light'}
                config={{
                  displaylogo: false,
                  displayModeBar: false,
                  responsive: true,
                }}
                data={[
                  {
                    x: points.map((point) => point.time),
                    y: points.map((point) => point.value),
                    type: 'scatter',
                    mode: 'lines',
                    name: metric.label,
                    line: { color: metricColor, width: 3, shape: 'spline' },
                    fill: 'tozeroy',
                    fillcolor: `${metricColor}14`,
                    hovertemplate: `%{y:.2f} ${metric.unit}<extra>${metric.label}</extra>`,
                  },
                ]}
                layout={{
                  autosize: true,
                  margin: { l: 54, r: 20, t: 18, b: 48 },
                  paper_bgcolor: 'rgba(0,0,0,0)',
                  plot_bgcolor: 'rgba(0,0,0,0)',
                  font: {
                    family: 'Inter, ui-sans-serif, system-ui, sans-serif',
                    color: chartLabelColor,
                    size: 11,
                  },
                  hoverlabel: {
                    bgcolor: chartHoverColor,
                    bordercolor: chartHoverColor,
                    font: { color: chartHoverForeground },
                  },
                  xaxis: {
                    automargin: true,
                    title: { text: 'Czas fermentacji (h)', standoff: 8 },
                    gridcolor: chartGridColor,
                    linecolor: chartAxisColor,
                    tickcolor: chartAxisColor,
                    zeroline: false,
                    fixedrange: true,
                  },
                  yaxis: {
                    automargin: true,
                    title: {
                      text: `${metric.label} (${metric.unit})`,
                      standoff: 8,
                    },
                    gridcolor: chartGridColor,
                    linecolor: chartAxisColor,
                    tickcolor: chartAxisColor,
                    zeroline: false,
                    rangemode: activeMetric === 'sugar' ? 'tozero' : 'normal',
                    fixedrange: true,
                  },
                  showlegend: false,
                }}
                useResizeHandler
              />
            </Suspense>
          </div>
        </>
      ) : (
        <div className="empty-chart-placeholder mt-8 flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed px-6 text-center sm:min-h-[340px]">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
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
          <h3 className="mt-5 text-base font-semibold text-foreground">
            Wykres czeka na pierwszą warkę
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Wybierz rodzaj piwa i uruchom symulację, aby zobaczyć przebieg CO₂,
            VDK, cukru, etanolu oraz temperatury.
          </p>
        </div>
      )}
    </section>
  );
}
