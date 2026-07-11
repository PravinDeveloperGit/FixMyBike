import { useState } from "react";
import { Loader2, Search, Trash2, Shield, User, Mail, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../../../components/ui/Card";
import { useGetAllUsersQuery, useDeleteUserMutation } from "../adminApiSlice";

const roleColors = {
  customer: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  mechanic: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  admin:    "bg-primary/10 text-primary border-primary/20",
};

export default function AdminUsers() {
  const [roleFilter, setRoleFilter] = useState("all");
  const [search, setSearch] = useState("");
  const { data: res, isLoading, refetch } = useGetAllUsersQuery({ role: roleFilter });
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

  const users = res?.data || [];
  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user ${name}? This cannot be undone.`)) return;
    try {
      await deleteUser(id).unwrap();
      toast.success(`${name} deleted.`);
      refetch();
    } catch { toast.error("Failed to delete user"); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">User Management</h1>
        <p className="text-slate-400">{filtered.length} users found</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex gap-2">
          {["all", "customer", "mechanic", "admin"].map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold capitalize border transition-all ${
                roleFilter === r
                  ? "bg-primary text-black border-primary"
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-600"
              }`}
            >
              {r === "all" ? "All" : r}s
            </button>
          ))}
        </div>
      </div>

      {/* Users Grid */}
      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(user => (
            <Card key={user._id} className="relative group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=334155&color=fff`}
                    className="w-12 h-12 rounded-full"
                    alt={user.name}
                  />
                  <div>
                    <h3 className="text-white font-bold">{user.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${roleColors[user.role] || ""}`}>
                      {user.role}
                    </span>
                  </div>
                </div>
                {user.role !== "admin" && (
                  <button
                    onClick={() => handleDelete(user._id, user.name)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300 p-1"
                    disabled={isDeleting}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-slate-400">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  Joined {new Date(user.createdAt).toLocaleDateString()}
                </div>
              </div>
            </Card>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-16 text-slate-500">No users found</div>
          )}
        </div>
      )}
    </div>
  );
}
