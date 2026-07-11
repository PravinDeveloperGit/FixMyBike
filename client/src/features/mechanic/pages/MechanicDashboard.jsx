import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  Wrench, Navigation, Briefcase, IndianRupee, Power, PowerOff,
  CheckCircle2, Star, Clock, ChevronRight, Loader2, Bell
} from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import toast from "react-hot-toast";
import { useGetMechanicBookingsQuery, useGetMechanicHistoryQuery } from "../../booking/bookingApiSlice";

const serviceLabels = {
  flat_tire:       "Flat Tire Repair",
  chain_issue:     "Chain Replacement",
  brake_issue:     "Brake Adjustment",
  general_service: "General Maintenance",
};

export default function MechanicDashboard() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [isOnline, setIsOnline] = useState(true);

  const { data: activeRes, isLoading: activeLoading } = useGetMechanicBookingsQuery();
  const { data: historyRes, isLoading: historyLoading } = useGetMechanicHistoryQuery();

  const activeBookings = activeRes?.data || [];
  const historyBookings = historyRes?.data || [];
  const currentJob = activeBookings[0]; // Most recent active job

  const completed = historyBookings.filter((b) => b.status === "Completed");
  const totalEarned = completed.reduce((s, b) => s + (b.invoice?.totalAmount || 0), 0);
  const rated = completed.filter((b) => b.review?.rating);
  const avgRating = rated.length
    ? (rated.reduce((s, b) => s + b.review.rating, 0) / rated.length).toFixed(1)
    : "—";

  const toggleStatus = () => {
    setIsOnline(!isOnline);
    toast.success(`You are now ${!isOnline ? "Online" : "Offline"}`);
  };

  const isLoading = activeLoading || historyLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Mechanic Dashboard</h1>
          <p className="text-slate-400">Welcome back, {user?.name?.split(" ")[0] || "Mechanic"}! Here's your overview.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold ${
            isOnline ? "text-green-400 border-green-500/30 bg-green-500/10" : "text-slate-400 border-slate-700 bg-slate-800"
          }`}>
            <span className={`w-2 h-2 rounded-full ${isOnline ? "bg-green-400 animate-pulse" : "bg-slate-500"}`} />
            {isOnline ? "Online" : "Offline"}
          </div>
          <Button
            variant="outline"
            className={`p-2.5 rounded-xl border ${isOnline ? "border-red-500/30 text-red-400 hover:bg-red-500/10" : "border-green-500/30 text-green-400 hover:bg-green-500/10"}`}
            onClick={toggleStatus}
          >
            {isOnline ? <PowerOff className="w-5 h-5" /> : <Power className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Jobs Completed", value: isLoading ? "…" : completed.length,             icon: CheckCircle2, color: "text-green-400",  bg: "bg-green-500/10" },
          { label: "Total Earned",   value: isLoading ? "…" : `₹${totalEarned.toFixed(0)}`, icon: IndianRupee,  color: "text-primary",    bg: "bg-primary/10" },
          { label: "Avg Rating",     value: isLoading ? "…" : (avgRating !== "—" ? `${avgRating} ★` : "—"), icon: Star, color: "text-yellow-400", bg: "bg-yellow-500/10" },
          { label: "Active Jobs",    value: isLoading ? "…" : activeBookings.length,         icon: Briefcase,    color: "text-blue-400",   bg: "bg-blue-500/10" },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <Card key={i} className="flex items-center gap-3 py-4">
              <div className={`p-3 rounded-xl ${s.bg}`}><Icon className={`w-5 h-5 ${s.color}`} /></div>
              <div>
                <p className="text-slate-500 text-xs">{s.label}</p>
                <p className="text-white font-bold text-xl">{s.value}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Active Job */}
        <Card className="h-full">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-xl font-bold text-white">Current Job</h3>
            {activeBookings.length > 0 && (
              <Link to="/mechanic/active" className="text-primary text-sm hover:underline">Open →</Link>
            )}
          </div>

          {activeLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : currentJob ? (
            <div
              onClick={() => navigate("/mechanic/active")}
              className="cursor-pointer bg-slate-900/60 border border-primary/30 rounded-xl p-4 hover:border-primary/60 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-xs font-mono text-slate-500 mb-1">#{currentJob._id.slice(-6).toUpperCase()}</p>
                  <h4 className="text-white font-bold">
                    {serviceLabels[currentJob.serviceType] || currentJob.serviceType}
                  </h4>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold">
                  {currentJob.status}
                </span>
              </div>
              <div className="space-y-1.5 text-sm text-slate-400">
                <p className="flex items-center gap-2">👤 {currentJob.customer?.name}</p>
                {currentJob.location?.address && (
                  <p className="flex items-center gap-2"><Navigation className="w-3.5 h-3.5" /> {currentJob.location.address}</p>
                )}
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center">
                <span className="text-xs text-slate-500">
                  {new Date(currentJob.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </span>
                <span className="text-primary text-sm font-semibold flex items-center gap-1">
                  Continue <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 border border-slate-700">
                <Wrench className="w-8 h-8 text-slate-500" />
              </div>
              <p className="text-white font-medium mb-1">No active job</p>
              <p className="text-slate-400 text-sm max-w-xs mb-4">Stay online to receive job requests.</p>
              <Link to="/mechanic/requests">
                <Button className="text-sm flex items-center gap-2">
                  <Bell className="w-4 h-4" /> View Requests
                </Button>
              </Link>
            </div>
          )}
        </Card>

        {/* Recent Job History */}
        <Card className="h-full">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-xl font-bold text-white">Recent History</h3>
            <Link to="/mechanic/earnings" className="text-primary text-sm hover:underline">View All →</Link>
          </div>

          {historyLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : historyBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                <Briefcase className="w-8 h-8 text-slate-500" />
              </div>
              <p className="text-slate-400 text-sm">No completed jobs yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {historyBookings.slice(0, 5).map((b) => (
                <div key={b._id} className="flex items-center justify-between p-3 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-slate-700 transition-all">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      b.status === "Completed" ? "bg-green-500/10" : "bg-red-500/10"
                    }`}>
                      {b.status === "Completed"
                        ? <CheckCircle2 className="w-4 h-4 text-green-400" />
                        : <span className="text-red-400 text-xs">✕</span>
                      }
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">
                        {serviceLabels[b.serviceType] || b.serviceType}
                      </p>
                      <p className="text-slate-500 text-xs">
                        {b.customer?.name} · {new Date(b.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {b.invoice?.totalAmount > 0 && (
                      <p className="text-green-400 font-bold text-sm">₹{b.invoice.totalAmount}</p>
                    )}
                    {b.review?.rating && (
                      <p className="text-yellow-400 text-xs">{"★".repeat(b.review.rating)}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
