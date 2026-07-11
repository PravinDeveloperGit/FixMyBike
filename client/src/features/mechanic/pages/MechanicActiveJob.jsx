import { useState, useEffect, useRef } from "react";
import {
  MapPin, Phone, CheckCircle2, Navigation, Loader2,
  Camera, UploadCloud, DollarSign, Wrench, AlertCircle
} from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import useSocket from "../../../hooks/useSocket";
import {
  useGetMechanicBookingsQuery,
  useUpdateBookingStatusMutation,
  useGenerateInvoiceMutation,
} from "../../booking/bookingApiSlice";

// Status pipeline
const STEPS = [
  { key: "Accepted",    label: "On My Way",     desc: "Navigating to customer location" },
  { key: "Arrived",     label: "Arrived",       desc: "You have reached the customer" },
  { key: "In Progress", label: "Work Started",  desc: "Upload before photo & start service" },
  { key: "Completed",   label: "Job Done",      desc: "Generate invoice to finish" },
];

export default function MechanicActiveJob() {
  const navigate = useNavigate();
  const socket = useSocket();
  const fileInputRef = useRef(null);

  const { data: bookingsResponse, isLoading, refetch } = useGetMechanicBookingsQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateBookingStatusMutation();
  const [generateInvoice, { isLoading: isGenerating }] = useGenerateInvoiceMutation();

  const activeBooking = bookingsResponse?.data?.[0];

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [beforePhoto, setBeforePhoto] = useState(null);
  const [afterPhoto, setAfterPhoto] = useState(null);
  const [invoiceForm, setInvoiceForm] = useState({
    partsCost: "",
    laborCost: "",
    partsDetails: "",
  });

  // Sync step from DB status
  useEffect(() => {
    if (activeBooking) {
      const idx = STEPS.findIndex((s) => s.key === activeBooking.status);
      setCurrentStepIndex(idx >= 0 ? idx : 0);
    }
  }, [activeBooking]);

  // ─── Step Handlers ───────────────────────────────────────────────────────
  const handleMarkArrived = async () => {
    try {
      const formData = new FormData();
      formData.append("status", "Arrived");
      formData.append("note", "Mechanic has arrived at the location");
      await updateStatus({ bookingId: activeBooking._id, formData }).unwrap();
      toast.success("✅ Marked as Arrived!");
      refetch();
    } catch { toast.error("Failed to update status"); }
  };

  const handleStartWork = async () => {
    if (!beforePhoto) {
      toast.error("Please upload a before photo first!");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("status", "In Progress");
      formData.append("note", "Work has started");
      formData.append("images", beforePhoto);
      await updateStatus({ bookingId: activeBooking._id, formData }).unwrap();
      toast.success("🔧 Work started! Before photo uploaded.");
      refetch();
    } catch { toast.error("Failed to update status"); }
  };

  const handleCompleteJob = async () => {
    if (!invoiceForm.laborCost) {
      toast.error("Please enter the labor cost!");
      return;
    }
    try {
      await generateInvoice({
        bookingId: activeBooking._id,
        invoiceData: {
          partsCost: Number(invoiceForm.partsCost) || 0,
          laborCost: Number(invoiceForm.laborCost),
          partsDetails: invoiceForm.partsDetails,
        },
      }).unwrap();
      toast.success("🎉 Invoice generated! Job Completed!");
      setTimeout(() => navigate("/mechanic/dashboard"), 2000);
    } catch { toast.error("Failed to generate invoice"); }
  };

  // ─── Loading / Empty States ───────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!activeBooking) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6">
          <Wrench className="w-10 h-10 text-slate-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">No Active Job</h2>
        <p className="text-slate-400 max-w-sm mb-6">
          You don't have any ongoing repairs. Accept a job request to get started.
        </p>
        <Button onClick={() => navigate("/mechanic/requests")}>
          View Job Requests
        </Button>
      </div>
    );
  }

  const totalBill = (Number(invoiceForm.partsCost) || 0) + (Number(invoiceForm.laborCost) || 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Active Job</h1>
          <p className="text-slate-400 font-mono text-sm">
            #{activeBooking._id.slice(-8).toUpperCase()}
          </p>
        </div>
        <div className={`px-4 py-2 rounded-xl font-bold text-sm border ${
          activeBooking.status === "Completed"
            ? "bg-green-500/10 text-green-400 border-green-500/30"
            : "bg-primary/10 text-primary border-primary/30"
        }`}>
          {activeBooking.status}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Progress + Actions */}
        <div className="lg:col-span-2 space-y-6">

          {/* Progress Stepper */}
          <Card>
            <h3 className="text-lg font-bold text-white mb-6">Job Progress</h3>
            <div className="relative flex justify-between mb-8">
              <div className="absolute top-4 left-0 right-0 h-1 bg-slate-800 z-0" />
              <div
                className="absolute top-4 left-0 h-1 bg-primary z-0 transition-all duration-500"
                style={{ width: `${(currentStepIndex / (STEPS.length - 1)) * 100}%` }}
              />
              {STEPS.map((step, idx) => (
                <div key={step.key} className="relative z-10 flex flex-col items-center w-1/4">
                  <div className={`w-8 h-8 rounded-full border-4 flex items-center justify-center transition-all ${
                    idx <= currentStepIndex
                      ? "bg-primary border-primary/30 text-black"
                      : "bg-slate-900 border-slate-700 text-slate-500"
                  }`}>
                    {idx < currentStepIndex ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span className={`text-xs mt-2 font-medium text-center ${
                    idx <= currentStepIndex ? "text-white" : "text-slate-500"
                  }`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Current Step Description */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 mb-6">
              <p className="text-slate-400 text-sm">
                <span className="text-primary font-semibold">Current: </span>
                {STEPS[currentStepIndex]?.desc}
              </p>
            </div>

            {/* ─── Step 0 → Mark Arrived ─── */}
            {currentStepIndex === 0 && (
              <Button onClick={handleMarkArrived} disabled={isUpdating} className="w-full h-14 text-lg">
                {isUpdating ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "📍 I Have Arrived"}
              </Button>
            )}

            {/* ─── Step 1 → Upload Before Photo & Start ─── */}
            {currentStepIndex === 1 && (
              <div className="space-y-4">
                <h4 className="text-white font-semibold flex items-center gap-2">
                  <Camera className="w-4 h-4 text-primary" /> Upload Before Photo
                </h4>
                <input
                  type="file" accept="image/*" className="hidden"
                  ref={fileInputRef}
                  onChange={(e) => setBeforePhoto(e.target.files[0])}
                />
                {beforePhoto ? (
                  <div className="bg-slate-800 rounded-xl p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={URL.createObjectURL(beforePhoto)}
                        className="w-14 h-14 rounded-lg object-cover border border-slate-700"
                        alt="preview"
                      />
                      <span className="text-slate-300 text-sm truncate max-w-[200px]">{beforePhoto.name}</span>
                    </div>
                    <button onClick={() => setBeforePhoto(null)} className="text-red-400 text-sm hover:underline">Remove</button>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-10 flex flex-col items-center gap-2 text-slate-400 hover:text-white hover:bg-slate-800 border-2 border-dashed border-slate-700 hover:border-primary transition-all rounded-xl"
                  >
                    <UploadCloud className="w-10 h-10" />
                    <span className="font-medium">Click to take / upload photo</span>
                    <span className="text-xs">JPG, PNG up to 10MB</span>
                  </button>
                )}
                <Button
                  onClick={handleStartWork}
                  disabled={isUpdating || !beforePhoto}
                  className="w-full h-14 text-lg"
                >
                  {isUpdating ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "🔧 Start Work"}
                </Button>
              </div>
            )}

            {/* ─── Step 2 → Invoice & Complete ─── */}
            {currentStepIndex === 2 && (
              <div className="space-y-4">
                <h4 className="text-white font-semibold flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-400" /> Generate Invoice
                </h4>

                <Input
                  label="Parts Replaced (Description)"
                  placeholder="e.g. Brake Pads, Inner Tube, Chain"
                  value={invoiceForm.partsDetails}
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, partsDetails: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Parts Cost ($)"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={invoiceForm.partsCost}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, partsCost: e.target.value })}
                  />
                  <Input
                    label="Labor Cost ($) *"
                    type="number"
                    min="0"
                    placeholder="25"
                    value={invoiceForm.laborCost}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, laborCost: e.target.value })}
                  />
                </div>

                {/* Live total preview */}
                <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
                  <div className="flex justify-between text-slate-400 text-sm mb-2">
                    <span>Parts</span><span>${Number(invoiceForm.partsCost) || 0}</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-sm mb-3">
                    <span>Labor</span><span>${Number(invoiceForm.laborCost) || 0}</span>
                  </div>
                  <div className="flex justify-between text-xl font-bold text-green-400 pt-3 border-t border-slate-800">
                    <span>Total</span><span>${totalBill}</span>
                  </div>
                </div>

                <Button
                  onClick={handleCompleteJob}
                  disabled={isGenerating || !invoiceForm.laborCost}
                  className="w-full h-14 text-lg bg-green-600 hover:bg-green-500"
                >
                  {isGenerating ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "✅ Complete Job & Send Invoice"}
                </Button>
              </div>
            )}

            {/* ─── Step 3 → Done ─── */}
            {currentStepIndex === 3 && (
              <div className="text-center py-6">
                <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">Job Completed!</h3>
                <p className="text-slate-400 mb-6">Invoice sent to the customer.</p>
                <Button onClick={() => navigate("/mechanic/dashboard")}>
                  Back to Dashboard
                </Button>
              </div>
            )}
          </Card>

          {/* Before Images (once uploaded) */}
          {activeBooking.beforeImages?.length > 0 && (
            <Card>
              <h3 className="text-lg font-semibold text-white mb-4">📷 Before Service Photos</h3>
              <div className="grid grid-cols-2 gap-4">
                {activeBooking.beforeImages.map((img, i) => (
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
        </div>

        {/* Right column: Customer Details */}
        <div className="space-y-6">
          <Card className="border-t-4 border-t-primary">
            <h3 className="text-lg font-bold text-white mb-4">Customer</h3>
            <div className="flex items-center gap-4 mb-6">
              <img
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(activeBooking.customer?.name || "C")}&background=facc15&color=000`}
                className="w-14 h-14 rounded-full border-2 border-primary"
                alt="customer"
              />
              <div>
                <h4 className="text-white font-bold">{activeBooking.customer?.name}</h4>
                <p className="text-slate-400 text-sm">{activeBooking.customer?.email}</p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 block mb-1">Bike</span>
                <span className="text-white font-medium">
                  {activeBooking.bikeDetails?.model || activeBooking.bikeModel}
                </span>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 block mb-1">Service</span>
                <span className="text-white font-medium capitalize">
                  {activeBooking.serviceType?.replace(/_/g, " ")}
                </span>
              </div>
              {activeBooking.location?.address && (
                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block mb-1">Location</span>
                  <span className="text-white font-medium flex gap-2">
                    <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    {activeBooking.location.address}
                  </span>
                </div>
              )}
              {activeBooking.bikeDetails?.issueDescription && (
                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block mb-1">Issue</span>
                  <span className="text-white font-medium italic text-xs">
                    "{activeBooking.bikeDetails.issueDescription}"
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800">
              <a
                href={`tel:${activeBooking.customer?.phone}`}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500 hover:text-white transition-colors font-semibold text-sm"
              >
                <Phone className="w-4 h-4" /> Call Customer
              </a>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
