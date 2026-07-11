import { NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { 
  LayoutDashboard, 
  CalendarCheck, 
  MapPin, 
  History, 
  Settings, 
  LogOut, 
  Wrench,
  Users,
  Briefcase
} from "lucide-react";
import { logout } from "../../features/auth/authSlice";

function Sidebar({ onClose }) {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const role = user?.role || "customer";

  const getLinks = () => {
    if (role === "admin") {
      return [
        { name: "Overview", icon: LayoutDashboard, path: "/admin/dashboard" },
        { name: "Users", icon: Users, path: "/admin/users" },
        { name: "Mechanics", icon: Wrench, path: "/admin/mechanics" },
        { name: "Bookings", icon: CalendarCheck, path: "/admin/bookings" },
      ];
    }
    if (role === "mechanic") {
      return [
        { name: "Dashboard", icon: LayoutDashboard, path: "/mechanic/dashboard" },
        { name: "Job Requests", icon: Briefcase, path: "/mechanic/requests" },
        { name: "Active Job", icon: MapPin, path: "/mechanic/active" },
        { name: "Earnings", icon: History, path: "/mechanic/earnings" },
      ];
    }
    return [
      { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
      { name: "Book a Mechanic", icon: Wrench, path: "/dashboard/book" },
      { name: "Active Service", icon: MapPin, path: "/dashboard/tracking" },
      { name: "History", icon: History, path: "/dashboard/history" },
    ];
  };

  const links = getLinks();

  return (
    <aside className="w-full h-full bg-slate-900 border-r border-slate-800 flex flex-col">
      <div className="p-6">
        <NavLink to="/" className="flex items-center gap-2 mb-10" onClick={onClose}>
          <div className="bg-primary/20 p-2 rounded-xl">
            <Wrench className="w-6 h-6 text-primary" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">
            FixMy<span className="text-primary">Bike</span>
          </span>
        </NavLink>

        <nav className="space-y-2">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? "bg-primary text-black font-semibold shadow-[0_0_20px_rgba(250,204,21,0.2)]"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                {link.name}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-slate-800">
        <nav className="space-y-2">
          <NavLink
            to="/profile"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive
                  ? "bg-slate-800 text-white font-semibold"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`
            }
          >
            <Settings className="w-5 h-5" />
            Profile Settings
          </NavLink>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all text-left"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;