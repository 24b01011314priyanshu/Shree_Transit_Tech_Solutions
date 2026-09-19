import { Link } from "react-router-dom";

const COMPANY_NAME = "Shree Transit Tech Solutions Pvt. Ltd."; // alt text ke liye, screen readers ke liye zaroori hai

export default function Logo({ className = "" }) {
  return (
    <Link to="/" className={`flex items-center ${className}`}>
      <img src="/LOGO1.jpeg" alt={COMPANY_NAME} className="h-12 w-26 object-contain" />
    </Link>
  );
}

export { COMPANY_NAME };