import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-7xl font-extrabold text-brand-500">404</p>
      <h1 className="mt-4 text-2xl font-bold text-ink">Page not found</h1>
      <p className="mt-2 max-w-sm text-muted">The page you're looking for doesn't exist or may have moved.</p>
      <Link to="/" className="btn-primary mt-6">
        <Home className="h-4 w-4" /> Back home
      </Link>
    </div>
  );
}
