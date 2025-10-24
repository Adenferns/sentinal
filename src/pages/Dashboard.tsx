import DashboardLayout from "@/components/Layout/DashboardLayout";
import StatCard from "@/components/Dashboard/StatCard";
import ThreatActivityChart from "@/components/Dashboard/ThreatActivityChart";
import HighThreatUsers from "@/components/Dashboard/HighThreatUsers";
import LiveActivityFeed from "@/components/Dashboard/LiveActivityFeed";
import { Shield, AlertTriangle, Users, Activity } from "lucide-react";

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Active Threats"
            value={42}
            icon={AlertTriangle}
            variant="danger"
            trend={{ value: 12, isPositive: false }}
          />
          <StatCard
            title="Total Users"
            value={1247}
            icon={Users}
            variant="default"
            trend={{ value: 8, isPositive: true }}
          />
          <StatCard
            title="Messages Analyzed"
            value="8.2K"
            icon={Activity}
            variant="success"
            trend={{ value: 15, isPositive: true }}
          />
          <StatCard
            title="System Health"
            value="98%"
            icon={Shield}
            variant="success"
            trend={{ value: 2, isPositive: true }}
          />
        </div>

        {/* Main Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Chart - spans 2 columns */}
          <div className="lg:col-span-2">
            <ThreatActivityChart />
          </div>

          {/* High Threat Users */}
          <div className="lg:col-span-1">
            <HighThreatUsers />
          </div>
        </div>

        {/* Live Activity Feed - Full Width */}
        <LiveActivityFeed />
      </div>
    </DashboardLayout>
  );
}
