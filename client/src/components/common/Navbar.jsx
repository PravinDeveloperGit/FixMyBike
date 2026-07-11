import { Link, useNavigate } from "react-router-dom";
import { Menu, UserCircle, LogOut } from "lucide-react";
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../features/auth/authSlice";

import Button from "../ui/Button";

function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const getDashboardLink = () => {
    if (!user) return "/login";
    if (user.role === "admin") return "/admin/dashboard";
    if (user.role === "mechanic") return "/mechanic/dashboard";
    return "/dashboard";
  };

  return (
    <nav className="fixed top-0 w-full z-50 glass border-b border-white/10">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4">
        
        <Link to="/" className="text-2xl font-bold gradient-text">
          FixMyBike
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link to="/">Home</Link>
          <Link to="/services">Services</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>

          {!token ? (
            <div className="flex items-center gap-4 border-l border-white/10 pl-6 ml-2">
              <Link to="/login" className="font-semibold hover:text-primary transition-colors">
                Login
              </Link>
              <Link to="/register">
                <Button>Register</Button>
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-4 border-l border-white/10 pl-6 ml-2">
              <Link to={getDashboardLink()}>
                <Button variant="outline" className="flex items-center gap-2 border-primary/50 hover:bg-primary/10">
                  <UserCircle className="w-4 h-4" />
                  Dashboard
                </Button>
              </Link>
              <Button onClick={handleLogout} className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border-0 flex items-center gap-2">
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          )}
        </div>

        <button
          className="md:hidden"
          onClick={() => setOpen(!open)}
        >
          <Menu />
        </button>
      </div>

      {open && (
        <div className="md:hidden px-6 pb-4 flex flex-col gap-4">
          <Link to="/">Home</Link>
          <Link to="/services">Services</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          
          <div className="h-px w-full bg-white/10 my-2"></div>
          
          {!token ? (
            <div className="flex flex-col gap-3">
              <Link to="/login" className="w-full text-center py-2 rounded-lg border border-white/10 hover:bg-white/5">
                Login
              </Link>
              <Link to="/register" className="w-full">
                <Button className="w-full">Register</Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Link to={getDashboardLink()} className="w-full">
                <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                  <UserCircle className="w-4 h-4" />
                  Dashboard
                </Button>
              </Link>
              <Button onClick={handleLogout} className="w-full bg-red-500/10 text-red-500 flex items-center justify-center gap-2">
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;