import { Users, Wrench, CalendarCheck, TrendingUp, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react";
import Card from "../../../components/ui/Card";
import { useGetAdminStatsQuery, useGetAllBookingsQuery } from "../adminApiSlice";
import { Link } from "react-router-dom";

const statusColors = {
  Pending:     "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Accepted:    "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Arrived:     "bg-purple-500/10 text-purple-400 border-purple-500/20",
  "In Progress":"bg-orange-500/10 text-orange-400 border-orange-500/20",
  Completed:   "bg-green-500/10 text-green-400 border-green-500/20",
  Cancelled:   "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function AdminDashboard() {
  const { data: statsRes, isLoading: statsLoading } = useGetAdminStatsQuery();
  const { data: bookingsRes, isLoading: bookingsLoading } = useGetAllBookingsQuery({ status: "all" });

  const stats = statsRes?.data;
  const bookings = bookingsRes?.data?.bookings || [];
  const recent = bookings.slice(0, 8);

  const statCards = [
    { title: "Total Customers",  value: stats?.totalUsers,     icon: Users,          color: "text-blue-400",   bg: "bg-blue-500/10" },
    { title: "Total Mechanics",  value: stats?.totalMechanics, icon: Wrench,         color: "text-orange-400", bg: "bg-orange-500/10" },
    { title: "Total Bookings",   value: stats?.totalBookings,  icon: CalendarCheck,  color: "text-green-400",  bg: "bg-green-500/10" },
    { title: "Total Revenue",    value: stats?.totalRevenue,   icon: TrendingUp,     color: "text-primary",    bg: "bg-primary/10", prefix: "₹" },
  ];

  const statusBreakdown = [
    { label: "Pending",     icon: Clock,         color: "text-yellow-400" },
    { label: "In Progress", icon: Wrench,        color: "text-orange-400" },
    { label: "Completed",   icon: CheckCircle,   color: "text-green-400" },
    { label: "Cancelled",   icon: XCircle,       color: "text-red-400" },
  ].map(s => ({
    ...s,
    count: bookings.filter(b => b.status === s.label).length
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Admin Overview</h1>
        <p className="text-slate-400">Full platform control and real-time monitoring.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="flex items-center gap-4">
              <div className={`p-4 rounded-xl ${stat.bg}`}>
                <Icon className={`w-7 h-7 ${stat.color}`} />
              </div>
              <div>
                <p className="text-slate-400 text-sm">{stat.title}</p>
                <h3 className="text-2xl font-bold text-white">
                  {statsLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : `${stat.prefix || ""}${(stat.value || 0).toLocaleString()}`}
                </h3>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Status Breakdown */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statusBreakdown.map((s, i) => {
          const Icon = s.icon;
          return (
            <Card key={i} className="text-center py-6">
              <Icon className={`w-8 h-8 mx-auto mb-3 ${s.color}`} />
              <p className="text-2xl font-bold text-white">{s.count}</p>
              <p className="text-slate-400 text-sm mt-1">{s.label}</p>
            </Card>
          );
        })}
      </div>

      {/* Recent Bookings Table */}
      <Card>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">Recent Bookings</h3>
          <Link to="/admin/bookings" className="text-primary hover:underline text-sm font-semibold">
            View All →
          </Link>
        </div>
        {bookingsLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="w-7 h-7 animate-spin text-primary" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-500 border-b border-slate-800">
                  <th className="text-left py-3 px-2">ID</th>
                  <th className="text-left py-3 px-2">Customer</th>
                  <th className="text-left py-3 px-2">Service</th>
                  <th className="text-left py-3 px-2">Mechanic</th>
                  <th className="text-left py-3 px-2">Status</th>
                  <th className="text-left py-3 px-2">Date</th>
                  <th className="text-left py-3 px-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((b) => (
                  <tr key={b._id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-2 font-mono text-xs text-slate-400">#{b._id.slice(-6)}</td>
                    <td className="py-3 px-2 text-white">{b.customer?.name || "—"}</td>
                    <td className="py-3 px-2 text-slate-300 capitalize">{b.serviceType?.replace(/_/g, " ")}</td>
                    <td className="py-3 px-2 text-slate-300">{b.assignedMechanic?.name || <span className="text-red-400">Unassigned</span>}</td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-1 rounded-full text-xs border ${statusColors[b.status] || "bg-slate-700"}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-slate-400">{new Date(b.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 px-2">
                      <Link to={`/admin/bookings`} className="text-primary hover:underline text-xs">
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
