import { useNavigate } from "react-router-dom";
import {
  Briefcase, DollarSign, Star, Clock, Loader2,
  CheckCircle2, XCircle, Camera, User, Wrench, CalendarCheck
} from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import { useGetMechanicHistoryQuery } from "../../booking/bookingApiSlice";

const serviceLabels = {
  flat_tire:       "Flat Tire Repair",
  chain_issue:     "Chain Replacement",
  brake_issue:     "Brake Adjustment",
  general_service: "General Maintenance",
};

export default function MechanicEarnings() {
  const navigate = useNavigate();
  const { data: res, isLoading } = useGetMechanicHistoryQuery();

  const history = res?.data || [];
  const completed = history.filter((b) => b.status === "Completed");
  const totalEarned = completed.reduce((s, b) => s + (b.invoice?.totalAmount || 0), 0);
  const rated = completed.filter((b) => b.review?.rating);
  const avgRating = rated.length
    ? (rated.reduce((s, b) => s + b.review.rating, 0) / rated.length).toFixed(1)
    : null;

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Job History & Earnings</h1>
        <p className="text-slate-400">All your completed and cancelled service jobs.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Jobs Completed",  value: completed.length,           icon: CheckCircle2, color: "text-green-400",  bg: "bg-green-500/10" },
          { label: "Total Earned",    value: `₹${totalEarned.toFixed(0)}`,icon: DollarSign,  color: "text-primary",    bg: "bg-primary/10" },
          { label: "Avg Rating",      value: avgRating ? `${avgRating}★` : "—", icon: Star, color: "text-yellow-400", bg: "bg-yellow-500/10" },
          { label: "Total Jobs",      value: history.length,             icon: Briefcase,    color: "text-blue-400",   bg: "bg-blue-500/10" },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <Card key={i} className="flex items-center gap-3 py-5">
              <div className={`p-3 rounded-xl ${s.bg}`}><Icon className={`w-5 h-5 ${s.color}`} /></div>
              <div>
                <p className="text-slate-500 text-xs">{s.label}</p>
                <p className="text-white font-bold text-xl">{s.value}</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* History List */}
      {history.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-20 text-center border-dashed">
          <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6">
            <CalendarCheck className="w-10 h-10 text-slate-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">No Completed Jobs Yet</h2>
          <p className="text-slate-400 max-w-sm mb-6">
            Once you complete a service, it will appear here with full details and earnings.
          </p>
          <Button onClick={() => navigate("/mechanic/requests")}>View Job Requests</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {history.map((booking) => (
            <Card
              key={booking._id}
              className={`border-l-4 ${booking.status === "Completed" ? "border-l-green-500" : "border-l-red-500"}`}
            >
              <div className="flex flex-col md:flex-row md:items-start gap-5">
                {/* Left */}
                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p className="text-xs font-mono text-slate-500 mb-1">
                        #{booking._id.slice(-8).toUpperCase()} · {new Date(booking.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                      <h3 className="text-lg font-bold text-white">
                        {serviceLabels[booking.serviceType] || booking.serviceType?.replace(/_/g, " ")}
                      </h3>
                    </div>
                    <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${
                      booking.status === "Completed"
                        ? "bg-green-500/10 text-green-400 border-green-500/20"
                        : "bg-red-500/10 text-red-400 border-red-500/20"
                    }`}>
                      {booking.status === "Completed" ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {booking.status}
                    </span>
                  </div>

                  {/* Customer & bike details */}
                  <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" /> {booking.customer?.name || "Customer"}
                    </span>
                    {booking.bikeDetails?.model && (
                      <span className="flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5" /> {booking.bikeDetails.model}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(booking.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>

                  {/* Before photos */}
                  {booking.beforeImages?.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Camera className="w-3 h-3" /> Before:
                      </span>
                      {booking.beforeImages.slice(0, 3).map((img, i) => (
                        <img key={i} src={img} alt="Before" className="w-12 h-12 object-cover rounded-lg border border-slate-700" />
                      ))}
                    </div>
                  )}

                  {/* Customer review received */}
                  {booking.review?.rating && (
                    <div className="flex items-center gap-2 bg-yellow-500/5 border border-yellow-500/20 rounded-lg px-3 py-2 w-fit">
                      <span className="text-yellow-400 text-sm">{"★".repeat(booking.review.rating)}{"☆".repeat(5 - booking.review.rating)}</span>
                      {booking.review.text && (
                        <span className="text-slate-400 text-xs italic">"{booking.review.text}"</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Right: Invoice */}
                {booking.status === "Completed" && booking.invoice?.totalAmount > 0 && (
                  <div className="md:w-44 shrink-0">
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 text-sm">
                      <p className="text-slate-500 text-xs mb-3 font-semibold uppercase tracking-wide">Invoice</p>
                      {booking.invoice.partsDetails && (
                        <div className="flex justify-between text-slate-400 mb-1 text-xs">
                          <span>Parts</span><span>₹{booking.invoice.partsCost}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-slate-400 mb-2 text-xs">
                        <span>Labor</span><span>₹{booking.invoice.laborCost}</span>
                      </div>
                      <div className="flex justify-between font-bold pt-2 border-t border-slate-700">
                        <span className="text-white text-sm">Earned</span>
                        <span className="text-green-400 text-lg">₹{booking.invoice.totalAmount}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Timeline accordion */}
              {booking.timeline?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-800">
                  <p className="text-xs text-slate-500 mb-2 uppercase tracking-wide">Activity Log</p>
                  <div className="flex flex-wrap gap-3">
                    {booking.timeline.map((t, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-xs text-slate-400">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                        <span className="text-slate-300 font-medium">{t.status}</span>
                        <span>·</span>
                        <span>{new Date(t.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
