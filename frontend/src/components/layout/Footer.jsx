import { Link } from "react-router-dom";
import { Twitter, Linkedin, Mail } from "lucide-react";
import Logo from "./Logo";
import { useState } from "react";
import { useToast } from "../../context/ToastContext";

export default function Footer() {
  const [email, setEmail] = useState("");
  const { showToast } = useToast();

  function handleSubscribe(e) {
    e.preventDefault();
    if (!email) return;
    showToast("Thanks for subscribing! Check your inbox to confirm.", "success");
    setEmail("");
  }

  return (
    <footer className="border-t border-line bg-section">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            We design and build web products airport SITC services for growing businesses and smooth transit from first prototype to
            production scale.
          </p>
          <div className="mt-5 flex items-center gap-3">
            {[Twitter, Linkedin, Mail].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-muted transition-colors hover:border-brand-500 hover:text-brand-600"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-ink">Company</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li><Link to="/about" className="hover:text-brand-600">About</Link></li>
            <li><Link to="/services" className="hover:text-brand-600">Services</Link></li>
            <li><Link to="/projects" className="hover:text-brand-600">Projects</Link></li>
            <li><Link to="/careers" className="hover:text-brand-600">Careers</Link></li>
            <li><Link to="/blog" className="hover:text-brand-600">Blog</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-ink">Support</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li><Link to="/contact" className="hover:text-brand-600">Contact</Link></li>
            <li><Link to="/faq" className="hover:text-brand-600">FAQ</Link></li>
            <li><Link to="/privacy" className="hover:text-brand-600">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-brand-600">Terms of Service</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-ink">Stay updated</h4>
          <p className="mt-4 text-sm text-muted">Product notes and engineering write-ups, once or twice a month.</p>
          <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="shreedixit2018@gmail.com"
              className="input"
            />
            <button className="btn-primary shrink-0 px-4">Join</button>
          </form>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} Shree Transit Tech Solutions. All rights reserved.</p>
          {/* <p>Built with React, Node.js & PostgreSQL.</p> */}
        </div>
      </div>
    </footer>
  );
}
