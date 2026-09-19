import { Routes, Route } from "react-router-dom";
import {
  LayoutDashboard, ClipboardList, Bell, User as UserIcon,
  Users, Sparkles, FolderKanban, Newspaper, MessageSquare, Briefcase,
} from "lucide-react";

import PublicLayout from "./components/layout/PublicLayout";
import DashboardShell from "./components/layout/DashboardShell";
import ProtectedRoute from "./components/common/ProtectedRoute";

import Home from "./pages/public/Home";
import About from "./pages/public/About";
import Services from "./pages/public/Services";
import ServiceDetail from "./pages/public/ServiceDetail";
import Projects from "./pages/public/Projects";
import ProjectDetail from "./pages/public/ProjectDetail";
import Blog from "./pages/public/Blog";
import BlogDetail from "./pages/public/BlogDetail";
import Contact from "./pages/public/Contact";
import Careers from "./pages/public/Careers";
import FAQ from "./pages/public/FAQ";
import NotFound from "./pages/public/NotFound";
import { Privacy, Terms } from "./pages/public/Legal";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AdminLogin from "./pages/auth/AdminLogin";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

import UserDashboard from "./pages/user/Dashboard";
import UserRequests from "./pages/user/Requests";
import NewRequest from "./pages/user/NewRequest";
import RequestDetail from "./pages/user/RequestDetail";
import UserNotifications from "./pages/user/Notifications";
import UserProfile from "./pages/user/Profile";

import AdminDashboard from "./pages/admin/Dashboard";
import AdminUsers from "./pages/admin/Users";
import AdminServices from "./pages/admin/Services";
import AdminProjects from "./pages/admin/Projects";
import AdminBlogs from "./pages/admin/Blogs";
import AdminRequests from "./pages/admin/Requests";
import AdminMessages from "./pages/admin/Messages";
import AdminCareers from "./pages/admin/Careers";

const userNavItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/dashboard/requests", label: "My Requests", icon: ClipboardList },
  { to: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { to: "/dashboard/profile", label: "Profile", icon: UserIcon },
];

const adminNavItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/services", label: "Services", icon: Sparkles },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban },
  { to: "/admin/blogs", label: "Blogs", icon: Newspaper },
  { to: "/admin/requests", label: "Requests", icon: ClipboardList },
  { to: "/admin/messages", label: "Messages", icon: MessageSquare },
  { to: "/admin/careers", label: "Careers", icon: Briefcase },
];

export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:id" element={<ServiceDetail />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogDetail />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
      </Route>

      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* User dashboard */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardShell items={userNavItems} title="My Dashboard" />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<UserDashboard />} />
        <Route path="/dashboard/requests" element={<UserRequests />} />
        <Route path="/dashboard/requests/new" element={<NewRequest />} />
        <Route path="/dashboard/requests/:id" element={<RequestDetail />} />
        <Route path="/dashboard/notifications" element={<UserNotifications />} />
        <Route path="/dashboard/profile" element={<UserProfile />} />
      </Route>

      {/* Admin dashboard */}
      <Route
        element={
          <ProtectedRoute requireAdmin>
            <DashboardShell items={adminNavItems} title="Admin Panel" />
          </ProtectedRoute>
        }
      >
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/services" element={<AdminServices />} />
        <Route path="/admin/projects" element={<AdminProjects />} />
        <Route path="/admin/blogs" element={<AdminBlogs />} />
        <Route path="/admin/requests" element={<AdminRequests />} />
        <Route path="/admin/messages" element={<AdminMessages />} />
        <Route path="/admin/careers" element={<AdminCareers />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
