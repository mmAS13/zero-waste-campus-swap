import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART_COLORS } from '../utils/constants';
import { formatPKR } from '../utils/helpers';

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <strong>{d.category}</strong>
      <div>
        {d.count} item{d.count === 1 ? '' : 's'}
      </div>
      <div>{formatPKR(d.value)}</div>
    </div>
  );
}

export default function CategoryChart({ data, height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2ece6" />
        <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#4b6358' }} tickLine={false} axisLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#4b6358' }} tickLine={false} axisLine={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(5,150,105,0.08)' }} />
        <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={56}>
          {data.map((entry, i) => (
            <Cell key={entry.category} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
