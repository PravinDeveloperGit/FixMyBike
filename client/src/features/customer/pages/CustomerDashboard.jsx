import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  Wrench, Clock, MapPin, AlertCircle, CalendarCheck,
  FileText, Star, DollarSign, Loader2, ChevronRight, CheckCircle2
} from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import { useGetCustomerBookingsQuery } from "../../booking/bookingApiSlice";

const statusColors = {
  Pending:      "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  Accepted:     "text-blue-400 bg-blue-500/10 border-blue-500/20",
  Arrived:      "text-purple-400 bg-purple-500/10 border-purple-500/20",
  "In Progress":"text-orange-400 bg-orange-500/10 border-orange-500/20",
  Completed:    "text-green-400 bg-green-500/10 border-green-500/20",
  Cancelled:    "text-red-400 bg-red-500/10 border-red-500/20",
};

const serviceLabels = {
  flat_tire:       "Flat Tire Repair",
  chain_issue:     "Chain Replacement",
  brake_issue:     "Brake Adjustment",
  general_service: "General Maintenance",
};

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { data: res, isLoading } = useGetCustomerBookingsQuery();

  const allBookings = res?.data || [];
  const activeBooking = allBookings.find(
    (b) => b.status !== "Completed" && b.status !== "Cancelled"
  );
  const completed = allBookings.filter((b) => b.status === "Completed");
  const totalSpent = completed.reduce((s, b) => s + (b.invoice?.totalAmount || 0), 0);
  const recent = allBookings.slice(0, 5);

  const quickActions = [
    { title: "Book a Mechanic",  icon: Wrench,        path: "/dashboard/book",     color: "text-primary",    bg: "bg-primary/10" },
    { title: "Active Service",   icon: MapPin,         path: "/dashboard/tracking", color: "text-green-500",  bg: "bg-green-500/10" },
    { title: "Service History",  icon: CalendarCheck,  path: "/dashboard/history",  color: "text-blue-500",   bg: "bg-blue-500/10" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back, {user?.name?.split(" ")[0] || "User"}! 👋
          </h1>
          <p className="text-slate-400">What do you need help with today?</p>
        </div>
        <Button onClick={() => navigate("/dashboard/book")} className="flex items-center gap-2">
          <Wrench className="w-5 h-5" /> Request Service
        </Button>
      </div>

      {/* Active booking banner */}
      {activeBooking && (
        <div
          onClick={() => navigate(`/dashboard/tracking?id=${activeBooking._id}`)}
          className="cursor-pointer bg-gradient-to-r from-primary/20 to-orange-500/20 border border-primary/30 rounded-2xl p-5 flex items-center justify-between hover:border-primary/60 transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-3 h-3 rounded-full bg-primary animate-ping absolute" />
              <div className="w-3 h-3 rounded-full bg-primary relative z-10" />
            </div>
            <div>
              <p className="text-white font-bold">Active Booking — {serviceLabels[activeBooking.serviceType] || activeBooking.serviceType}</p>
              <p className={`text-sm font-semibold mt-0.5 ${statusColors[activeBooking.status]?.split(" ")[0]}`}>
                Status: {activeBooking.status}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-primary" />
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {quickActions.map((action, i) => {
          const Icon = action.icon;
          return (
            <Link key={i} to={action.path}>
              <Card className="hover:border-slate-700 transition-all group cursor-pointer h-full">
                <div className="flex items-center gap-4">
                  <div className={`p-4 rounded-xl ${action.bg} group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-6 h-6 ${action.color}`} />
                  </div>
                  <h3 className="font-semibold text-white">{action.title}</h3>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Bookings",    value: allBookings.length,   icon: CalendarCheck, color: "text-blue-400",   bg: "bg-blue-500/10" },
          { label: "Completed",         value: completed.length,      icon: CheckCircle2,  color: "text-green-400",  bg: "bg-green-500/10" },
          { label: "Total Spent",       value: `₹${totalSpent.toFixed(0)}`, icon: DollarSign, color: "text-primary", bg: "bg-primary/10" },
          { label: "Active",            value: activeBooking ? 1 : 0, icon: Clock,         color: "text-yellow-400", bg: "bg-yellow-500/10" },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <Card key={i} className="flex items-center gap-3 py-4">
              <div className={`p-2.5 rounded-xl ${s.bg}`}><Icon className={`w-5 h-5 ${s.color}`} /></div>
              <div>
                <p className="text-slate-500 text-xs">{s.label}</p>
                <p className="text-white font-bold text-lg">{isLoading ? "…" : s.value}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" /> Recent Activity
              </h3>
              <Link to="/dashboard/history" className="text-primary text-sm hover:underline">View All →</Link>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : recent.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-slate-500" />
                </div>
                <p className="text-slate-400 mb-4">No bookings yet.</p>
                <Link to="/dashboard/book">
                  <Button variant="outline" className="text-sm">Book your first service</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recent.map((b) => (
                  <div
                    key={b._id}
                    onClick={() =>
                      b.status !== "Completed" && b.status !== "Cancelled"
                        ? navigate(`/dashboard/tracking?id=${b._id}`)
                        : navigate("/dashboard/history")
                    }
                    className="flex items-center justify-between p-3 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-slate-700 cursor-pointer transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                        <Wrench className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-white font-medium text-sm">
                          {serviceLabels[b.serviceType] || b.serviceType}
                        </p>
                        <p className="text-slate-500 text-xs mt-0.5">
                          {new Date(b.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                          {b.assignedMechanic?.name ? ` · ${b.assignedMechanic.name}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {b.invoice?.totalAmount > 0 && (
                        <span className="text-green-400 font-bold text-sm">₹{b.invoice.totalAmount}</span>
                      )}
                      <span className={`px-2 py-0.5 rounded-full text-xs border ${statusColors[b.status] || ""}`}>
                        {b.status}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Emergency Card */}
        <Card className="bg-gradient-to-br from-primary/20 to-orange-500/20 border-primary/30 relative overflow-hidden h-full">
          <div className="absolute top-0 right-0 p-4 opacity-20">
            <AlertCircle className="w-24 h-24 text-primary" />
          </div>
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-white mb-2">Emergency? 🚨</h3>
            <p className="text-slate-300 mb-6 text-sm">
              Stuck on the road? Get an SOS response from our nearest available mechanics.
            </p>
            <Button className="w-full bg-red-600 text-white hover:bg-red-700 hover:scale-100 shadow-lg shadow-red-600/20">
              Call Emergency Service
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
