import { useState, useEffect } from "react";
import { Navigation, Clock, User, Bike, MapPin, Bell, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import useSocket from "../../../hooks/useSocket";
import { useGetPendingBookingsQuery, useAcceptBookingMutation } from "../../booking/bookingApiSlice";

export default function JobRequests() {
  const socket = useSocket();
  const { data: response, isLoading, refetch } = useGetPendingBookingsQuery();
  const [acceptBooking, { isLoading: isAccepting }] = useAcceptBookingMutation();

  // Merge: DB pending bookings + live socket arrivals (avoiding duplicates)
  const [liveRequests, setLiveRequests] = useState([]);
  const [acceptingId, setAcceptingId] = useState(null);

  // Sync DB bookings into state on first load
  useEffect(() => {
    if (response?.data) {
      setLiveRequests(response.data);
    }
  }, [response]);

  // Real-time: listen for new bookings via socket
  useEffect(() => {
    if (!socket) return;

    const handleNewRequest = (booking) => {
      setLiveRequests((prev) => {
        if (prev.find((r) => r._id === booking._id)) return prev;
        toast("🔔 New Job Request Nearby!", {
          duration: 6000,
          style: { background: "#facc15", color: "#000", fontWeight: "bold" },
        });
        return [booking, ...prev];
      });
    };

    const handleBookingCancelled = (bookingId) => {
      setLiveRequests((prev) => prev.filter((r) => r._id !== bookingId));
    };

    socket.on("newBookingRequest", handleNewRequest);
    socket.on("bookingCancelled", handleBookingCancelled);

    return () => {
      socket.off("newBookingRequest", handleNewRequest);
      socket.off("bookingCancelled", handleBookingCancelled);
    };
  }, [socket]);

  const handleAccept = async (id) => {
    try {
      setAcceptingId(id);
      await acceptBooking(id).unwrap();
      toast.success("✅ Job Accepted! Heading to Active Job...");
      // Remove from list immediately
      setLiveRequests((prev) => prev.filter((r) => r._id !== id));
      setTimeout(() => {
        window.location.href = "/mechanic/active";
      }, 1000);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to accept booking");
    } finally {
      setAcceptingId(null);
    }
  };

  const handleReject = (id) => {
    setLiveRequests((prev) => prev.filter((req) => req._id !== id));
    toast("Job skipped.", { icon: "⏭️" });
  };

  const serviceLabels = {
    flat_tire: "Flat Tire Repair",
    chain_issue: "Chain Replacement",
    brake_issue: "Brake Adjustment",
    general_service: "General Maintenance",
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Job Requests</h1>
          <p className="text-slate-400">
            Manage incoming service requests in your area.
          </p>
        </div>
        <div className="bg-primary/10 text-primary px-4 py-2 rounded-xl border border-primary/20 flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
          </span>
          Live • {liveRequests.length} request{liveRequests.length !== 1 ? "s" : ""}
        </div>
      </div>

      {liveRequests.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-20 text-center border-dashed">
          <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6">
            <Bell className="w-10 h-10 text-slate-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">No active requests</h2>
          <p className="text-slate-400 max-w-sm">
            You are online and listening. You will be notified the moment a
            customer in your area requests a service.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {liveRequests.map((request) => (
            <Card
              key={request._id}
              className="relative overflow-hidden group border-l-4 border-l-primary"
            >
              {/* New badge */}
              <div className="absolute top-4 right-4">
                <span className="bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-xs font-bold border border-green-500/20 animate-pulse">
                  NEW REQUEST
                </span>
              </div>

              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1 space-y-4">
                  {/* ID & Service */}
                  <div>
                    <p className="text-xs text-primary font-mono mb-1">
                      #{request._id.slice(-6).toUpperCase()}
                    </p>
                    <h3 className="text-xl font-bold text-white">
                      {serviceLabels[request.serviceType] || request.serviceType.replace(/_/g, " ").toUpperCase()}
                    </h3>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-300">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>{request.customer?.name || "Customer"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Bike className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>{request.bikeDetails?.model || request.bikeModel || "Bike"}</span>
                    </div>
                    <div className="flex items-center gap-2 col-span-full">
                      <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                      <span className="truncate">{request.location?.address || "Location not specified"}</span>
                    </div>
                    {request.bikeDetails?.issueDescription && (
                      <div className="col-span-full bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-slate-400 italic text-xs">
                        "{request.bikeDetails.issueDescription}"
                      </div>
                    )}
                  </div>

                  {/* Time */}
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock className="w-3 h-3" />
                    {new Date(request.createdAt).toLocaleTimeString()}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col justify-center gap-3 min-w-[150px]">
                  <Button
                    onClick={() => handleAccept(request._id)}
                    disabled={isAccepting && acceptingId === request._id}
                    className="w-full"
                  >
                    {isAccepting && acceptingId === request._id ? (
                      <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                    ) : (
                      "✓ Accept Job"
                    )}
                  </Button>
                  <Button
                    onClick={() => handleReject(request._id)}
                    variant="outline"
                    className="w-full border-slate-700 text-slate-300 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/50"
                  >
                    Skip
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
