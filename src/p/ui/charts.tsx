import { useEffect, useRef } from 'react';
import { Chart, LineController, BarController, DoughnutController, RadarController, LineElement, BarElement, PointElement, ArcElement, CategoryScale, LinearScale, RadialLinearScale, Filler, Tooltip, Legend, type ChartConfiguration } from 'chart.js';
Chart.register(LineController, BarController, DoughnutController, RadarController, LineElement, BarElement, PointElement, ArcElement, CategoryScale, LinearScale, RadialLinearScale, Filler, Tooltip, Legend);

const css = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#888';
export function ChartBox({ config, height = 260 }: { config: ChartConfiguration; height?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    Chart.defaults.font.family = 'Inter, system-ui, sans-serif'; Chart.defaults.color = css('--muted'); Chart.defaults.borderColor = css('--border');
    const c = new Chart(ref.current, { ...config, options: { responsive: true, maintainAspectRatio: false, animation: { duration: 700 }, plugins: { legend: { display: config.type === 'doughnut' || (config.data.datasets?.length ?? 0) > 1, position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 14 } }, tooltip: { backgroundColor: '#1F2937', padding: 10, cornerRadius: 10, titleFont: { weight: 'bold' } } }, ...(config.options || {}) } as ChartConfiguration['options'] });
    return () => c.destroy();
  }, [JSON.stringify(config.data), config.type]); // eslint-disable-line
  return <div style={{ position: 'relative', height }}><canvas ref={ref} /></div>;
}
export function gradientFill(alpha = 0.25) {
  return (ctx: { chart: Chart }) => { const { ctx: c, chartArea } = ctx.chart; if (!chartArea) return `rgba(30,111,217,${alpha})`; const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom); g.addColorStop(0, `rgba(30,111,217,${alpha})`); g.addColorStop(1, 'rgba(30,111,217,0)'); return g; };
}
export const PALETTE = ['#1E6FD9', '#5B9BEA', '#93BFF2', '#FF8A00', '#16A34A', '#64748B', '#1759B3', '#7FA8DD', '#B8D2F5', '#94A3B8'];
