import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { unitSuffix } from '../format';
import type { HourlyPoint, Unit } from '../types';
import styles from './HourlyChart.module.css';

interface HourlyChartProps {
  hourly: HourlyPoint[];
  unit: Unit;
}

function hourLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric' });
}

export function HourlyChart({ hourly, unit }: HourlyChartProps) {
  const data = hourly.map((h) => ({
    time: hourLabel(h.time),
    temp: Math.round(h.temperature),
  }));

  const temps = data.map((d) => d.temp);
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const suffix = unitSuffix(unit);

  return (
    <section
      className={styles.card}
      aria-label={`Hourly temperature for the next 24 hours, ranging from ${min}°${suffix} to ${max}°${suffix}`}
    >
      <h2 className={styles.heading}>Next 24 Hours</h2>
      <div className={styles.chart}>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="time" interval={3} tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              width={44}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}°`}
              domain={['dataMin - 2', 'dataMax + 2']}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                boxShadow: 'var(--shadow-md)',
                color: 'var(--text)',
              }}
              labelStyle={{ color: 'var(--text-muted)' }}
              formatter={(value) => `${value}°${suffix}`}
            />
            <Line
              type="monotone"
              dataKey="temp"
              name="Temperature"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
