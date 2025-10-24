import DashboardLayout from '@/components/Layout/DashboardLayout';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const threatTrendData = [
  { date: 'Mon', threats: 12, high: 3, medium: 5, low: 4 },
  { date: 'Tue', threats: 19, high: 5, medium: 8, low: 6 },
  { date: 'Wed', threats: 15, high: 4, medium: 6, low: 5 },
  { date: 'Thu', threats: 25, high: 8, medium: 10, low: 7 },
  { date: 'Fri', threats: 22, high: 7, medium: 9, low: 6 },
  { date: 'Sat', threats: 8, high: 2, medium: 3, low: 3 },
  { date: 'Sun', threats: 10, high: 3, medium: 4, low: 3 },
];

const threatLevelData = [
  { name: 'Critical', value: 12, color: 'hsl(var(--destructive))' },
  { name: 'High', value: 28, color: 'hsl(var(--accent))' },
  { name: 'Medium', value: 45, color: 'hsl(var(--secondary))' },
  { name: 'Low', value: 35, color: 'hsl(var(--success))' },
];

const userActivityData = [
  { hour: '00:00', messages: 5, threats: 2 },
  { hour: '04:00', messages: 3, threats: 1 },
  { hour: '08:00', messages: 45, threats: 8 },
  { hour: '12:00', messages: 67, threats: 12 },
  { hour: '16:00', messages: 54, threats: 10 },
  { hour: '20:00', messages: 38, threats: 7 },
  { hour: '23:00', messages: 15, threats: 3 },
];

export default function Analytics() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Analytics & Insights</h2>
          <p className="text-muted-foreground">Comprehensive threat analysis and system metrics</p>
        </div>

        {/* Weekly Threat Trend */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-foreground mb-4">Weekly Threat Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={threatTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '0.5rem',
                }}
              />
              <Legend />
              <Bar dataKey="high" stackId="a" fill="hsl(var(--destructive))" name="High" />
              <Bar dataKey="medium" stackId="a" fill="hsl(var(--accent))" name="Medium" />
              <Bar dataKey="low" stackId="a" fill="hsl(var(--success))" name="Low" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Threat Distribution */}
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-foreground mb-4">Threat Level Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={threatLevelData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {threatLevelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* User Activity Pattern */}
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-foreground mb-4">24-Hour Activity Pattern</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={userActivityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '0.5rem',
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="messages" stroke="hsl(var(--primary))" strokeWidth={2} name="Messages" />
                <Line type="monotone" dataKey="threats" stroke="hsl(var(--destructive))" strokeWidth={2} name="Threats" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-6 md:grid-cols-4">
          <div className="rounded-lg border border-border bg-card p-6">
            <h4 className="text-sm font-medium text-muted-foreground">Detection Rate</h4>
            <p className="mt-2 text-3xl font-bold text-foreground">94.2%</p>
            <p className="text-xs text-success mt-1">↑ 2.4% from last week</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <h4 className="text-sm font-medium text-muted-foreground">Avg Response Time</h4>
            <p className="mt-2 text-3xl font-bold text-foreground">2.3m</p>
            <p className="text-xs text-success mt-1">↓ 0.5m from last week</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <h4 className="text-sm font-medium text-muted-foreground">False Positives</h4>
            <p className="mt-2 text-3xl font-bold text-foreground">5.8%</p>
            <p className="text-xs text-success mt-1">↓ 1.2% from last week</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <h4 className="text-sm font-medium text-muted-foreground">Escalated Cases</h4>
            <p className="mt-2 text-3xl font-bold text-foreground">23</p>
            <p className="text-xs text-destructive mt-1">↑ 5 from last week</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
