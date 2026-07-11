import { useState } from "react";
import { Loader2, Search, Wrench, Mail, Calendar, Star, Briefcase } from "lucide-react";
import Card from "../../../components/ui/Card";
import { useGetAllMechanicsQuery, useGetAllBookingsQuery } from "../adminApiSlice";

export default function AdminMechanics() {
  const [search, setSearch] = useState("");
  const { data: mecRes, isLoading } = useGetAllMechanicsQuery();
  const { data: bookRes } = useGetAllBookingsQuery({ status: "all" });

  const mechanics = mecRes?.data || [];
  const allBookings = bookRes?.data?.bookings || [];

  const filtered = mechanics.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.email.toLowerCase().includes(search.toLowerCase())
  );

  const getMechanicStats = (mechanicId) => {
    const myBookings = allBookings.filter(b => b.assignedMechanic?._id === mechanicId);
    const completed = myBookings.filter(b => b.status === "Completed");
    const revenue = completed.reduce((sum, b) => sum + (b.invoice?.totalAmount || 0), 0);
    const avgRating = completed.filter(b => b.review?.rating).length > 0
      ? (completed.reduce((s, b) => s + (b.review?.rating || 0), 0) / completed.filter(b => b.review?.rating).length).toFixed(1)
      : "N/A";
    return { total: myBookings.length, completed: completed.length, revenue, avgRating };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Mechanics</h1>
        <p className="text-slate-400">{filtered.length} mechanics registered</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search mechanics..."
          className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(m => {
            const stats = getMechanicStats(m._id);
            return (
              <Card key={m._id} className="relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full blur-2xl" />
                <div className="flex items-center gap-4 mb-6">
                  <img
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=f97316&color=fff`}
                    className="w-14 h-14 rounded-full border-2 border-orange-500/30"
                    alt={m.name}
                  />
                  <div>
                    <h3 className="text-white font-bold">{m.name}</h3>
                    <span className="text-xs text-orange-400 flex items-center gap-1">
                      <Wrench className="w-3 h-3" /> Mechanic
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-sm mb-6">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Mail className="w-3.5 h-3.5" />
                    <span className="truncate">{m.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    Joined {new Date(m.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-900/60 p-3 rounded-lg text-center border border-slate-800">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Briefcase className="w-3.5 h-3.5 text-blue-400" />
                    </div>
                    <p className="text-white font-bold text-lg">{stats.completed}</p>
                    <p className="text-slate-500 text-xs">Jobs Done</p>
                  </div>
                  <div className="bg-slate-900/60 p-3 rounded-lg text-center border border-slate-800">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Star className="w-3.5 h-3.5 text-yellow-400" />
                    </div>
                    <p className="text-white font-bold text-lg">{stats.avgRating}</p>
                    <p className="text-slate-500 text-xs">Avg Rating</p>
                  </div>
                  <div className="bg-slate-900/60 p-3 rounded-lg text-center border border-slate-800 col-span-2">
                    <p className="text-green-400 font-bold text-xl">₹{stats.revenue.toFixed(2)}</p>
                    <p className="text-slate-500 text-xs">Total Revenue</p>
                  </div>
                </div>
              </Card>
            );
          })}
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-16 text-slate-500">No mechanics found</div>
          )}
        </div>
      )}
    </div>
  );
}
