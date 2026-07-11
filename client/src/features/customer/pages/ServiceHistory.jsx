import { Link, useNavigate } from "react-router-dom";
import {
  CalendarCheck, Wrench, Star, DollarSign, Clock, ChevronRight,
  Loader2, Package, CheckCircle2, XCircle, Camera
} from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import { useGetCustomerBookingsQuery } from "../../booking/bookingApiSlice";

const statusColors = {
  Pending:      "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Accepted:     "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Arrived:      "bg-purple-500/10 text-purple-400 border-purple-500/20",
  "In Progress":"bg-orange-500/10 text-orange-400 border-orange-500/20",
  Completed:    "bg-green-500/10 text-green-400 border-green-500/20",
  Cancelled:    "bg-red-500/10 text-red-400 border-red-500/20",
};

const serviceLabels = {
  flat_tire:       "Flat Tire Repair",
  chain_issue:     "Chain Replacement",
  brake_issue:     "Brake Adjustment",
  general_service: "General Maintenance",
};

export default function ServiceHistory() {
  const navigate = useNavigate();
  const { data: res, isLoading } = useGetCustomerBookingsQuery();

  const allBookings = res?.data || [];
  // Completed = full history, Cancelled = also history
  const history = allBookings.filter(
    (b) => b.status === "Completed" || b.status === "Cancelled"
  ).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  const totalSpent = history
    .filter((b) => b.status === "Completed")
    .reduce((sum, b) => sum + (b.invoice?.totalAmount || 0), 0);

  const avgRating = (() => {
    const rated = history.filter((b) => b.review?.rating);
    if (!rated.length) return null;
    return (rated.reduce((s, b) => s + b.review.rating, 0) / rated.length).toFixed(1);
  })();

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Service History</h1>
        <p className="text-slate-400">All your past and completed bookings.</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="flex items-center gap-4">
          <div className="p-3 bg-green-500/10 rounded-xl"><CheckCircle2 className="w-6 h-6 text-green-400" /></div>
          <div>
            <p className="text-slate-400 text-sm">Services Done</p>
            <p className="text-2xl font-bold text-white">{history.filter(b => b.status === "Completed").length}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-xl"><DollarSign className="w-6 h-6 text-primary" /></div>
          <div>
            <p className="text-slate-400 text-sm">Total Spent</p>
            <p className="text-2xl font-bold text-white">₹{totalSpent.toFixed(0)}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="p-3 bg-yellow-500/10 rounded-xl"><Star className="w-6 h-6 text-yellow-400" /></div>
          <div>
            <p className="text-slate-400 text-sm">Avg Rating Given</p>
            <p className="text-2xl font-bold text-white">{avgRating ? `${avgRating} ★` : "—"}</p>
          </div>
        </Card>
      </div>

      {/* History List */}
      {history.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-20 text-center border-dashed">
          <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6">
            <CalendarCheck className="w-10 h-10 text-slate-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">No Past Services</h2>
          <p className="text-slate-400 max-w-sm mb-6">
            Once you complete a service, it will appear here with full details.
          </p>
          <Button onClick={() => navigate("/dashboard/book")}>Book a Service</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {history.map((booking) => (
            <Card key={booking._id} className="group hover:border-slate-700 transition-all">
              <div className="flex flex-col md:flex-row md:items-start gap-5">
                {/* Left: Service Info */}
                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p className="text-xs font-mono text-slate-500 mb-1">
                        #{booking._id.slice(-8).toUpperCase()} · {new Date(booking.updatedAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}
                      </p>
                      <h3 className="text-lg font-bold text-white">
                        {serviceLabels[booking.serviceType] || booking.serviceType?.replace(/_/g, " ")}
                      </h3>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${statusColors[booking.status]}`}>
                      {booking.status === "Completed" ? "✅ Completed" : "❌ Cancelled"}
                    </span>
                  </div>

                  {/* Details row */}
                  <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                    {booking.bikeDetails?.model && (
                      <span className="flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5" /> {booking.bikeDetails.model}
                      </span>
                    )}
                    {booking.assignedMechanic?.name && (
                      <span className="flex items-center gap-1.5">
                        👷 {booking.assignedMechanic.name}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> {new Date(booking.createdAt).toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" })}
                    </span>
                  </div>

                  {/* Before images thumbnails */}
                  {booking.beforeImages?.length > 0 && (
                    <div className="flex gap-2">
                      <span className="text-xs text-slate-500 self-center flex items-center gap-1">
                        <Camera className="w-3 h-3" /> Before:
                      </span>
                      {booking.beforeImages.slice(0, 3).map((img, i) => (
                        <img key={i} src={img} alt="Before" className="w-12 h-12 object-cover rounded-lg border border-slate-700" />
                      ))}
                    </div>
                  )}

                  {/* Review */}
                  {booking.review?.rating && (
                    <div className="flex items-center gap-2">
                      <div className="flex text-yellow-400 text-sm">
                        {"★".repeat(booking.review.rating)}{"☆".repeat(5 - booking.review.rating)}
                      </div>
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
                      <p className="text-slate-500 text-xs mb-3 flex items-center gap-1">
                        <Package className="w-3 h-3" /> Invoice
                      </p>
                      {booking.invoice.partsDetails && (
                        <div className="flex justify-between text-slate-400 mb-1 text-xs">
                          <span>Parts</span><span>₹{booking.invoice.partsCost}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-slate-400 mb-2 text-xs">
                        <span>Labor</span><span>₹{booking.invoice.laborCost}</span>
                      </div>
                      <div className="flex justify-between font-bold pt-2 border-t border-slate-700">
                        <span className="text-white text-sm">Total</span>
                        <span className="text-green-400 text-base">₹{booking.invoice.totalAmount}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
