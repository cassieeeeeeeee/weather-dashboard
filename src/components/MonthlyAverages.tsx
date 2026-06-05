import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useClimate } from '../hooks/useClimate';
import { StateMessage } from './StateMessage';
import { tempLabel } from '../format';
import type { Location, MonthlyAverage, Unit } from '../types';
import styles from './MonthlyAverages.module.css';

interface MonthlyAveragesProps {
  location: Location;
  unit: Unit;
}

interface ChartPoint {
  label: string;
  mean: number;
  high: number;
  low: number;
  range: [number, number];
}

export function MonthlyAverages({ location, unit }: MonthlyAveragesProps) {
  const { data, status, error, retry } = useClimate(location, unit);
  const suffix = unit === 'fahrenheit' ? 'F' : 'C';

  return (
    <section className={styles.card} aria-label="Average temperature by month">
      <header className={styles.head}>
        <h2 className={styles.heading}>Yearly Averages</h2>
        <p className={styles.sub}>Average temperature by month · last 5 years</p>
      </header>

      {status === 'loading' && <StateMessage spinner title="Loading climate averages…" />}

      {status === 'error' && (
        <StateMessage
          tone="error"
          icon="⚠️"
          title="Couldn’t load climate averages"
          detail={error ?? 'Please try again.'}
          actionLabel="Try again"
          onAction={retry}
        />
      )}

      {status === 'success' && data && <Averages data={data} suffix={suffix} />}
    </section>
  );
}

function Averages({ data, suffix }: { data: MonthlyAverage[]; suffix: string }) {
  const points: ChartPoint[] = data.map((d) => ({
    label: d.label,
    mean: Math.round(d.tempMean),
    high: Math.round(d.tempMax),
    low: Math.round(d.tempMin),
    range: [Math.round(d.tempMin), Math.round(d.tempMax)],
  }));

  const warmest = data.reduce((a, b) => (b.tempMean > a.tempMean ? b : a));
  const coolest = data.reduce((a, b) => (b.tempMean < a.tempMean ? b : a));
  const annual = Math.round(data.reduce((s, d) => s + d.tempMean, 0) / data.length);

  return (
    <>
      <dl className={styles.stats}>
        <div className={styles.stat}>
          <dt>Annual avg</dt>
          <dd>
            {annual}°{suffix}
          </dd>
        </div>
        <div className={styles.stat}>
          <dt>Warmest</dt>
          <dd>
            {warmest.label} · {tempLabel(warmest.tempMean)}
            {suffix}
          </dd>
        </div>
        <div className={styles.stat}>
          <dt>Coolest</dt>
          <dd>
            {coolest.label} · {tempLabel(coolest.tempMean)}
            {suffix}
          </dd>
        </div>
      </dl>

      <div className={styles.chart}>
        <ResponsiveContainer width="100%" height={240}>
          <ComposedChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              width={44}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}°`}
              domain={['dataMin - 3', 'dataMax + 3']}
            />
            <Tooltip content={<AveragesTooltip suffix={suffix} />} />
            <Area type="monotone" dataKey="range" stroke="none" isAnimationActive={false} />
            <Line
              type="monotone"
              dataKey="mean"
              name="Average"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}

interface AveragesTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
  suffix: string;
}

function AveragesTooltip({ active, payload, suffix }: AveragesTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0].payload;
  return (
    <div className={styles.tooltip}>
      <p className={styles.tipMonth}>{d.label}</p>
      <p className={styles.tipRow}>
        <span>High</span>
        <span>
          {d.high}°{suffix}
        </span>
      </p>
      <p className={styles.tipRow}>
        <span>Avg</span>
        <span>
          {d.mean}°{suffix}
        </span>
      </p>
      <p className={styles.tipRow}>
        <span>Low</span>
        <span>
          {d.low}°{suffix}
        </span>
      </p>
    </div>
  );
}
