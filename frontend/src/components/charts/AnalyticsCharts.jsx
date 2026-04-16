import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import GlassCard from '../common/GlassCard.jsx';

const piePalette = ['#ffb454', '#7de7d1', '#7f9cb8'];

export default function AnalyticsCharts({ charts }) {
  return (
    <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
      <GlassCard className="min-h-[320px]">
        <h3 className="font-display text-xl text-white">Course Progress</h3>
        <p className="mt-1 text-sm text-slate-300">Average completion percentage by course.</p>
        <div className="mt-5 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.progressByCourse}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#b6cbda', fontSize: 12 }} />
              <YAxis tick={{ fill: '#b6cbda', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  background: '#0f1f30',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 18
                }}
              />
              <Bar dataKey="averageProgress" radius={[8, 8, 0, 0]} fill="#7de7d1" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard className="min-h-[320px]">
        <h3 className="font-display text-xl text-white">Completion Ratio</h3>
        <p className="mt-1 text-sm text-slate-300">Completed versus active enrollments.</p>
        <div className="mt-5 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={charts.completionBreakdown} dataKey="value" nameKey="name" innerRadius={56} outerRadius={84}>
                {charts.completionBreakdown.map((entry, index) => (
                  <Cell key={entry.name} fill={piePalette[index % piePalette.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#0f1f30',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 18
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard className="xl:col-span-2">
        <h3 className="font-display text-xl text-white">Activity Trend</h3>
        <p className="mt-1 text-sm text-slate-300">Enrollment, completion, and interaction movement over time.</p>
        <div className="mt-5 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={charts.userActivityTrend}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: '#b6cbda', fontSize: 12 }} />
              <YAxis tick={{ fill: '#b6cbda', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  background: '#0f1f30',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 18
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="enrollments" stroke="#ffb454" strokeWidth={3} />
              <Line type="monotone" dataKey="completions" stroke="#7de7d1" strokeWidth={3} />
              <Line type="monotone" dataKey="interactions" stroke="#93b5ce" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
}
