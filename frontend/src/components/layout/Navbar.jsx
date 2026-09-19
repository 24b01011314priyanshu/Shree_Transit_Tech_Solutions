import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Bell, LayoutDashboard, LogOut, User as UserIcon } from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";

const links = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/projects", label: "Projects" },
  { to: "/about", label: "About" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (user && user.role === "USER") {
      api
        .get("/notifications")
        .then((res) => setUnread(res.data.notifications.filter((n) => !n.isRead).length))
        .catch(() => {});
    }
  }, [user]);

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled ? "bg-white/85 backdrop-blur-md shadow-soft border-b border-line" : "bg-white/60 backdrop-blur-sm"
      }`}
    >
      <div className={`container-x flex items-center justify-between transition-all duration-300 ${scrolled ? "h-16" : "h-20"}`}>
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? "text-brand-600" : "text-ink/80 hover:text-brand-600"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {/*  Login/Register temporarily disabled
           {!user && (
            <>
              <Link to="/login" className="btn-ghost">
                Log in
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </>
          )} */}
          {user && (
            <div className="relative flex items-center gap-2">
              {user.role === "USER" && (
                <button
                  className="relative flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-section"
                  onClick={() => navigate("/dashboard/notifications")}
                >
                  <Bell className="h-5 w-5" />
                  {unread > 0 && (
                    <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-brand-500" />
                  )}
                </button>
              )}
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-medium hover:bg-section"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
                  {user.name?.[0]?.toUpperCase()}
                </span>
                {user.name?.split(" ")[0]}
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 top-12 w-48 rounded-xl border border-line bg-white p-1.5 shadow-card"
                  >
                    <Link
                      to={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-section"
                      onClick={() => setMenuOpen(false)}
                    >
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                    {user.role === "USER" && (
                      <Link
                        to="/dashboard/profile"
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-section"
                        onClick={() => setMenuOpen(false)}
                      >
                        <UserIcon className="h-4 w-4" /> Profile
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <button className="lg:hidden" onClick={() => setMobileOpen((o) => !o)}>
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-line bg-white lg:hidden"
          >
            <div className="container-x flex flex-col gap-1 py-4">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-section"
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-line pt-3">
                {!user ? (
                  <>
                    <Link to="/login" className="btn-secondary w-full" onClick={() => setMobileOpen(false)}>
                      Log in
                    </Link>
                    <Link to="/register" className="btn-primary w-full" onClick={() => setMobileOpen(false)}>
                      Get Started
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                      className="btn-primary w-full"
                      onClick={() => setMobileOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <button className="btn-secondary w-full" onClick={handleLogout}>
                      Logout
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
