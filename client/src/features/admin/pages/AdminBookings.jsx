import { useState } from "react";
import { Loader2, Search, ChevronDown, Eye, X, CheckCircle, UserCheck, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import {
  useGetAllBookingsQuery,
  useAdminUpdateStatusMutation,
  useAdminCancelBookingMutation,
  useAdminAssignMechanicMutation,
  useGetAllMechanicsQuery,
} from "../adminApiSlice";

const STATUS_OPTIONS = ["all", "Pending", "Accepted", "Arrived", "In Progress", "Completed", "Cancelled"];

const statusColors = {
  Pending:      "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Accepted:     "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Arrived:      "bg-purple-500/10 text-purple-400 border-purple-500/20",
  "In Progress":"bg-orange-500/10 text-orange-400 border-orange-500/20",
  Completed:    "bg-green-500/10 text-green-400 border-green-500/20",
  Cancelled:    "bg-red-500/10 text-red-400 border-red-500/20",
};

const STATUS_FLOW = ["Pending", "Accepted", "Arrived", "In Progress", "Completed"];

export default function AdminBookings() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [assignMechanicId, setAssignMechanicId] = useState("");

  const { data: bookingsRes, isLoading, refetch } = useGetAllBookingsQuery({ status: statusFilter });
  const { data: mechanicsRes } = useGetAllMechanicsQuery();
  const [adminUpdateStatus, { isLoading: isUpdating }] = useAdminUpdateStatusMutation();
  const [adminCancelBooking, { isLoading: isCancelling }] = useAdminCancelBookingMutation();
  const [adminAssignMechanic, { isLoading: isAssigning }] = useAdminAssignMechanicMutation();

  const bookings = bookingsRes?.data?.bookings || [];
  const mechanics = mechanicsRes?.data || [];

  const filtered = bookings.filter(b =>
    b.customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
    b._id.includes(search) ||
    b.serviceType?.includes(search.toLowerCase())
  );

  const handleStatusChange = async (bookingId, status) => {
    try {
      await adminUpdateStatus({ id: bookingId, status, note: `Status changed to ${status} by Admin` }).unwrap();
      toast.success(`Status updated to ${status}`);
      if (selectedBooking?._id === bookingId) {
        setSelectedBooking(prev => ({ ...prev, status }));
      }
      refetch();
    } catch { toast.error("Failed to update status"); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await adminCancelBooking(id).unwrap();
      toast.success("Booking cancelled");
      setSelectedBooking(null);
      refetch();
    } catch { toast.error("Failed to cancel"); }
  };

  const handleAssign = async (bookingId) => {
    if (!assignMechanicId) { toast.error("Select a mechanic first"); return; }
    try {
      await adminAssignMechanic({ bookingId, mechanicId: assignMechanicId }).unwrap();
      toast.success("Mechanic assigned!");
      refetch();
      setAssignMechanicId("");
    } catch { toast.error("Failed to assign mechanic"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Booking Management</h1>
          <p className="text-slate-400">{filtered.length} bookings found</p>
        </div>
        <button onClick={refetch} className="text-slate-400 hover:text-white flex items-center gap-2 text-sm">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by customer name or booking ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="relative">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="appearance-none pl-4 pr-10 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s === "all" ? "All Statuses" : s}</option>)}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Bookings List */}
        <div className="xl:col-span-2">
          <Card className="p-0 overflow-hidden">
            {isLoading ? (
              <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-900/80">
                    <tr className="text-slate-500">
                      <th className="text-left py-4 px-4">Booking</th>
                      <th className="text-left py-4 px-4">Customer</th>
                      <th className="text-left py-4 px-4">Mechanic</th>
                      <th className="text-left py-4 px-4">Status</th>
                      <th className="text-left py-4 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(b => (
                      <tr
                        key={b._id}
                        onClick={() => setSelectedBooking(b)}
                        className={`border-b border-slate-800/50 cursor-pointer transition-colors ${
                          selectedBooking?._id === b._id ? "bg-primary/5" : "hover:bg-slate-800/40"
                        }`}
                      >
                        <td className="py-3 px-4">
                          <p className="font-mono text-xs text-slate-400">#{b._id.slice(-6)}</p>
                          <p className="text-white text-xs capitalize">{b.serviceType?.replace(/_/g, " ")}</p>
                        </td>
                        <td className="py-3 px-4 text-slate-300">{b.customer?.name || "—"}</td>
                        <td className="py-3 px-4 text-slate-300">
                          {b.assignedMechanic?.name || <span className="text-red-400 text-xs">Unassigned</span>}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs border whitespace-nowrap ${statusColors[b.status] || ""}`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={(e) => { e.stopPropagation(); setSelectedBooking(b); }}
                            className="text-primary hover:underline text-xs flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3" /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr><td colSpan={5} className="text-center py-16 text-slate-500">No bookings found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Detail Panel */}
        <div>
          {selectedBooking ? (
            <Card className="sticky top-6 space-y-5">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-white">Booking Detail</h3>
                  <p className="text-xs font-mono text-slate-400">#{selectedBooking._id.slice(-8)}</p>
                </div>
                <button onClick={() => setSelectedBooking(null)} className="text-slate-500 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div className="bg-slate-900/60 p-3 rounded-lg">
                  <p className="text-slate-500 text-xs mb-1">Customer</p>
                  <p className="text-white font-medium">{selectedBooking.customer?.name}</p>
                  <p className="text-slate-400">{selectedBooking.customer?.email}</p>
                </div>
                <div className="bg-slate-900/60 p-3 rounded-lg">
                  <p className="text-slate-500 text-xs mb-1">Mechanic</p>
                  <p className="text-white font-medium">{selectedBooking.assignedMechanic?.name || "Not assigned"}</p>
                </div>
                <div className="bg-slate-900/60 p-3 rounded-lg">
                  <p className="text-slate-500 text-xs mb-1">Service / Bike</p>
                  <p className="text-white capitalize">{selectedBooking.serviceType?.replace(/_/g, " ")}</p>
                  <p className="text-slate-400 text-xs">{selectedBooking.bikeDetails?.model || selectedBooking.bikeModel}</p>
                </div>
                {selectedBooking.location?.address && (
                  <div className="bg-slate-900/60 p-3 rounded-lg">
                    <p className="text-slate-500 text-xs mb-1">Location</p>
                    <p className="text-white">{selectedBooking.location.address}</p>
                  </div>
                )}
                {selectedBooking.invoice?.totalAmount > 0 && (
                  <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-lg">
                    <p className="text-slate-400 text-xs mb-1">Invoice</p>
                    <p className="text-green-400 font-bold text-lg">₹{selectedBooking.invoice.totalAmount}</p>
                    <p className="text-xs text-slate-400">{selectedBooking.invoice.partsDetails}</p>
                  </div>
                )}
              </div>

              {/* Status Control */}
              {selectedBooking.status !== "Cancelled" && selectedBooking.status !== "Completed" && (
                <div className="space-y-3 pt-3 border-t border-slate-800">
                  <p className="text-white font-semibold text-sm">Change Status</p>
                  <div className="flex flex-wrap gap-2">
                    {STATUS_FLOW.map(s => (
                      <button
                        key={s}
                        disabled={s === selectedBooking.status || isUpdating}
                        onClick={() => handleStatusChange(selectedBooking._id, s)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          s === selectedBooking.status
                            ? "bg-primary/20 text-primary border-primary/30 cursor-default"
                            : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
                        }`}
                      >
                        {isUpdating ? <Loader2 className="w-3 h-3 animate-spin" /> : s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Assign Mechanic */}
              {(!selectedBooking.assignedMechanic || selectedBooking.status === "Pending") && (
                <div className="space-y-2 pt-3 border-t border-slate-800">
                  <p className="text-white font-semibold text-sm">Assign Mechanic</p>
                  <select
                    value={assignMechanicId}
                    onChange={e => setAssignMechanicId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">Select a mechanic...</option>
                    {mechanics.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                  </select>
                  <Button
                    onClick={() => handleAssign(selectedBooking._id)}
                    disabled={isAssigning}
                    className="w-full text-sm"
                  >
                    {isAssigning ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : <><UserCheck className="w-4 h-4 mr-2" />Assign</>}
                  </Button>
                </div>
              )}

              {/* Cancel */}
              {selectedBooking.status !== "Cancelled" && selectedBooking.status !== "Completed" && (
                <button
                  onClick={() => handleCancel(selectedBooking._id)}
                  disabled={isCancelling}
                  className="w-full py-2 rounded-xl text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white transition-colors text-sm flex items-center justify-center gap-2"
                >
                  {isCancelling ? <Loader2 className="w-4 h-4 animate-spin" /> : <><X className="w-4 h-4" /> Cancel Booking</>}
                </button>
              )}

              {/* Timeline */}
              {selectedBooking.timeline?.length > 0 && (
                <div className="pt-3 border-t border-slate-800">
                  <p className="text-white font-semibold text-sm mb-3">Activity Timeline</p>
                  <div className="space-y-2">
                    {[...selectedBooking.timeline].reverse().map((t, i) => (
                      <div key={i} className="flex gap-2 text-xs">
                        <div className="w-2 h-2 rounded-full bg-primary mt-1 shrink-0" />
                        <div>
                          <p className="text-white font-medium">{t.status}</p>
                          <p className="text-slate-500">{t.note}</p>
                          <p className="text-slate-600">{new Date(t.timestamp).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ) : (
            <Card className="flex flex-col items-center justify-center py-16 text-center border-dashed">
              <Eye className="w-10 h-10 text-slate-600 mb-4" />
              <p className="text-slate-400">Select a booking to view details and manage it</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
