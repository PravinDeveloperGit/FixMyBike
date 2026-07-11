import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2, Clock, MapPin, Wrench, Phone,
  Loader2, Star, Package, DollarSign
} from "lucide-react";
import toast from "react-hot-toast";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import useSocket from "../../../hooks/useSocket";
import {
  useGetCustomerBookingsQuery,
  useSubmitReviewMutation,
} from "../../booking/bookingApiSlice";

// Ordered status pipeline for the progress tracker
const STATUS_STEPS = [
  { key: "Pending",     label: "Request Sent",       color: "text-yellow-500",  bg: "bg-yellow-500" },
  { key: "Accepted",    label: "Mechanic Assigned",  color: "text-blue-400",    bg: "bg-blue-500" },
  { key: "Arrived",     label: "Mechanic Arrived",   color: "text-purple-400",  bg: "bg-purple-500" },
  { key: "In Progress", label: "Service In Progress",color: "text-orange-400",  bg: "bg-orange-500" },
  { key: "Completed",   label: "Service Completed",  color: "text-green-400",   bg: "bg-green-500" },
];

export default function TrackingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingIdParam = searchParams.get("id");

  const { data: bookingsResponse, isLoading, refetch } = useGetCustomerBookingsQuery();
  const [submitReview, { isLoading: isSubmittingReview }] = useSubmitReviewMutation();
  const socket = useSocket();

  const [liveBooking, setLiveBooking] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, text: "" });
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Find the active booking
  useEffect(() => {
    if (bookingsResponse?.data) {
      const found = bookingIdParam
        ? bookingsResponse.data.find((b) => b._id === bookingIdParam)
        : bookingsResponse.data.find((b) => b.status !== "Completed" && b.status !== "Cancelled")
            || bookingsResponse.data[0];
      if (found) {
        setLiveBooking(found);
        if (found.review?.rating) setReviewSubmitted(true);
      }
    }
  }, [bookingsResponse, bookingIdParam]);

  // Socket: real-time status updates
  useEffect(() => {
    if (!socket || !liveBooking) return;

    socket.emit("joinBooking", liveBooking._id);

    const handleStatusUpdate = ({ status, booking }) => {
      toast.success(`Status updated: ${status}`, { icon: "🔔" });
      // Merge full booking if provided, otherwise just update status
      setLiveBooking((prev) => booking || { ...prev, status });
    };

    const handleBookingAccepted = (booking) => {
      toast.success("🏍️ A mechanic accepted your request!", { duration: 5000 });
      setLiveBooking(booking);
    };

    const handleInvoiceGenerated = (booking) => {
      toast.success("🧾 Service complete! Your bill is ready.", { duration: 6000 });
      setLiveBooking(booking);
    };

    socket.on("statusUpdate", handleStatusUpdate);
    socket.on("bookingAccepted", handleBookingAccepted);
    socket.on("invoiceGenerated", handleInvoiceGenerated);

    return () => {
      socket.off("statusUpdate", handleStatusUpdate);
      socket.off("bookingAccepted", handleBookingAccepted);
      socket.off("invoiceGenerated", handleInvoiceGenerated);
    };
  }, [socket, liveBooking]);

  const handleReviewSubmit = async () => {
    try {
      await submitReview({
        bookingId: liveBooking._id,
        reviewData: reviewForm,
      }).unwrap();
      toast.success("⭐ Thank you for your review!");
      setReviewSubmitted(true);
    } catch {
      toast.error("Failed to submit review");
    }
  };

  // ─── Loading / Empty ─────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!liveBooking) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6">
          <Wrench className="w-10 h-10 text-slate-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">No Active Booking</h2>
        <p className="text-slate-400 max-w-sm mb-6">
          You don't have any ongoing service requests.
        </p>
        <Button onClick={() => navigate("/dashboard/book")}>Book a Mechanic</Button>
      </div>
    );
  }

  const currentStatus = liveBooking.status;
  const currentStepIdx = STATUS_STEPS.findIndex((s) => s.key === currentStatus);
  const statusInfo = STATUS_STEPS[currentStepIdx] || STATUS_STEPS[0];
  const isCompleted = currentStatus === "Completed";

  const serviceLabels = {
    flat_tire: "Flat Tire Repair",
    chain_issue: "Chain Replacement",
    brake_issue: "Brake Adjustment",
    general_service: "General Maintenance",
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Live Tracking</h1>
          <p className="text-slate-400 font-mono text-sm">
            Booking #{liveBooking._id.slice(-8).toUpperCase()}
          </p>
        </div>
        <div className={`px-4 py-2 rounded-full border ${statusInfo.color} border-current flex items-center gap-2 font-semibold`}>
          <span className={`w-2.5 h-2.5 rounded-full ${statusInfo.bg} animate-pulse`} />
          {statusInfo.label}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Progress + Invoice + Review */}
        <div className="lg:col-span-2 space-y-6">

          {/* Progress Timeline */}
          <Card>
            <h3 className="text-lg font-semibold text-white mb-6">Service Progress</h3>
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-800" />
              <div className="space-y-6 relative z-10">
                {STATUS_STEPS.map((step, idx) => {
                  const done = idx <= currentStepIdx;
                  const active = idx === currentStepIdx;
                  return (
                    <div key={step.key} className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-4 shrink-0 transition-all ${
                        done
                          ? "bg-primary border-primary/30"
                          : "bg-slate-900 border-slate-800"
                      }`}>
                        {done ? <CheckCircle2 className="w-4 h-4 text-black" /> : null}
                      </div>
                      <div>
                        <p className={`font-semibold text-sm ${
                          active ? "text-primary" : done ? "text-white" : "text-slate-500"
                        }`}>
                          {step.label}
                        </p>
                        {active && (
                          <p className="text-xs text-slate-500 mt-0.5">In progress...</p>
                        )}
                      </div>
                      {active && (
                        <span className="ml-auto text-xs bg-primary/10 text-primary px-2 py-1 rounded-full border border-primary/20 animate-pulse">
                          Current
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* Before Photos (shown once In Progress) */}
          {liveBooking.beforeImages?.length > 0 && (
            <Card>
              <h3 className="text-lg font-semibold text-white mb-4">📷 Before Service Photos</h3>
              <div className="grid grid-cols-2 gap-4">
                {liveBooking.beforeImages.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`Before ${i + 1}`}
                    className="w-full h-36 object-cover rounded-xl border border-slate-700"
                  />
                ))}
              </div>
            </Card>
          )}

          {/* Invoice (shown when Completed) */}
          {isCompleted && liveBooking.invoice?.totalAmount > 0 && (
            <Card className="border-t-4 border-t-green-500 bg-green-500/5">
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <DollarSign className="w-7 h-7 text-green-400" /> Service Bill
              </h3>

              <div className="bg-slate-900/80 rounded-xl border border-slate-800 overflow-hidden mb-6">
                <div className="p-4 space-y-3">
                  {liveBooking.invoice.partsDetails && (
                    <div className="flex justify-between items-start text-slate-300">
                      <span className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-slate-500" />
                        Parts ({liveBooking.invoice.partsDetails})
                      </span>
                      <span className="font-mono">${liveBooking.invoice.partsCost.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-slate-500" />
                      Labor / Service Charge
                    </span>
                    <span className="font-mono">${liveBooking.invoice.laborCost.toFixed(2)}</span>
                  </div>
                </div>
                <div className="border-t border-slate-700 p-4 flex justify-between items-center bg-green-500/10">
                  <span className="text-lg font-bold text-white">Total Paid</span>
                  <span className="text-2xl font-bold text-green-400 font-mono">
                    ${liveBooking.invoice.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Review Form */}
              {!reviewSubmitted ? (
                <div className="pt-6 border-t border-slate-800 space-y-4">
                  <h4 className="text-lg font-bold text-white">Rate Your Experience</h4>
                  <p className="text-slate-400 text-sm">Your honest feedback helps other customers.</p>

                  {/* Star Rating */}
                  <div className="flex gap-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                        className={`text-4xl transition-transform hover:scale-110 ${
                          reviewForm.rating >= star ? "text-yellow-400" : "text-slate-700"
                        }`}
                      >
                        ★
                      </button>
                    ))}
                    <span className="text-slate-400 text-sm self-center ml-2">
                      {reviewForm.rating}/5 stars
                    </span>
                  </div>

                  <Input
                    label="Write a Review (Optional)"
                    placeholder="How was the mechanic? Was the issue resolved?"
                    value={reviewForm.text}
                    onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })}
                  />

                  <Button
                    onClick={handleReviewSubmit}
                    disabled={isSubmittingReview}
                    className="w-full"
                  >
                    {isSubmittingReview ? (
                      <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                    ) : (
                      "Submit Review"
                    )}
                  </Button>
                </div>
              ) : (
                <div className="pt-6 border-t border-slate-800 text-center space-y-3">
                  <div className="text-4xl">
                    {"★".repeat(liveBooking.review?.rating || reviewForm.rating)}
                    {"☆".repeat(5 - (liveBooking.review?.rating || reviewForm.rating))}
                  </div>
                  <p className="text-green-400 font-bold text-lg">Thank you for your review!</p>
                  {(liveBooking.review?.text || reviewForm.text) && (
                    <p className="text-slate-300 italic text-sm">
                      "{liveBooking.review?.text || reviewForm.text}"
                    </p>
                  )}
                  <Button
                    onClick={() => navigate("/dashboard")}
                    variant="outline"
                    className="mt-4"
                  >
                    Back to Dashboard
                  </Button>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Right: Mechanic Info + Service Details */}
        <div className="space-y-6">
          {/* Mechanic Card */}
          {currentStatus !== "Pending" && liveBooking.assignedMechanic && (
            <Card className="border-primary/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />
              <h3 className="text-lg font-semibold text-white mb-4 relative z-10">Your Mechanic</h3>
              <div className="flex items-center gap-4 mb-4 relative z-10">
                <img
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(liveBooking.assignedMechanic?.name || "Mechanic")}&background=facc15&color=000`}
                  className="w-14 h-14 rounded-full border-2 border-primary"
                  alt="mechanic"
                />
                <div>
                  <h4 className="text-white font-bold">
                    {liveBooking.assignedMechanic?.name || "Assigned Mechanic"}
                  </h4>
                  <p className="text-yellow-400 text-sm">★ Verified Mechanic</p>
                </div>
              </div>
              <a
                href={`tel:${liveBooking.assignedMechanic?.phone}`}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500 hover:text-white transition-colors font-semibold text-sm"
              >
                <Phone className="w-4 h-4" /> Call Mechanic
              </a>
            </Card>
          )}

          {/* Service Details */}
          <Card>
            <h3 className="text-lg font-semibold text-white mb-4">Service Details</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-slate-500 mb-1">Service Type</p>
                <p className="text-white font-medium capitalize">
                  {serviceLabels[liveBooking.serviceType] || liveBooking.serviceType?.replace(/_/g, " ")}
                </p>
              </div>
              {liveBooking.bikeDetails?.model && (
                <div>
                  <p className="text-slate-500 mb-1">Bike</p>
                  <p className="text-white font-medium">{liveBooking.bikeDetails.model}</p>
                </div>
              )}
              {liveBooking.location?.address && (
                <div>
                  <p className="text-slate-500 mb-1">Location</p>
                  <p className="text-white font-medium flex gap-2">
                    <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    {liveBooking.location.address}
                  </p>
                </div>
              )}
              {liveBooking.bikeDetails?.issueDescription && (
                <div>
                  <p className="text-slate-500 mb-1">Issue Reported</p>
                  <p className="text-white font-medium italic text-xs">
                    "{liveBooking.bikeDetails.issueDescription}"
                  </p>
                </div>
              )}
              <div>
                <p className="text-slate-500 mb-1">Booked At</p>
                <p className="text-white font-medium">
                  {new Date(liveBooking.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          </Card>

          {/* Timeline History */}
          {liveBooking.timeline?.length > 0 && (
            <Card>
              <h3 className="text-lg font-semibold text-white mb-4">Activity Log</h3>
              <div className="space-y-3">
                {[...liveBooking.timeline].reverse().map((entry, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                    <div>
                      <p className="text-white font-medium">{entry.status}</p>
                      <p className="text-slate-500 text-xs">{entry.note}</p>
                      <p className="text-slate-600 text-xs">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
