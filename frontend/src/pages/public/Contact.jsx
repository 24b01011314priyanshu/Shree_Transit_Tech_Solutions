import { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import api from "../../api/axios";
import PageHeader from "./PageHeader";
import Reveal from "../../components/common/Reveal";
import { useToast } from "../../context/ToastContext";

const initial = { name: "", email: "", phone: "", subject: "", message: "" };

// Yahan apna poora office address likho (jitna exact, utna sahi map pin)

const mapSrc = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2205.576738795048!2d77.41067424070465!3d28.655671027131486!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cf10012f4b363%3A0xa54ace134d1f1abf!2sShree%20Transit%20Tech%20Solutions!5e0!3m2!1sen!2sin!4v1791066213784!5m2!1sen!2sin";
export default function Contact() {
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/contact", form);
      showToast("Message sent. We'll get back to you within one business day.", "success");
      setForm(initial);
    } catch (err) {
      showToast(err.response?.data?.message || "Something went wrong. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Contact" title="Let's talk about your project" description="Tell us a bit about what you're building and we'll follow up within one business day." />
      <section className="pb-16 pt-10 sm:pb-24 sm:pt-12">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <Reveal type="slideRight" className="lg:col-span-7 lg:-mt-2">
            <h2 className="text-xl font-bold text-ink">Get in touch</h2>
            <div className="mt-6 space-y-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Mail className="h-5 w-5" /></span>
                <div>
                  <p className="text-sm font-semibold text-ink">Email</p>
                  <p className="text-sm text-muted">hello@novatech.dev</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Phone className="h-5 w-5" /></span>
                <div>
                  <p className="text-sm font-semibold text-ink">Phone</p>
                  <p className="text-sm text-muted">+91 9718354801</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><MapPin className="h-5 w-5" /></span>
                <div>
                  <p className="text-sm font-semibold text-ink">Office</p>
                  <p className="text-sm text-muted">Remote-first, with hub in Ghaziabad</p>
                </div>
              </div>
            </div>

            {/* MAP */}
            <div className="mt-8 overflow-hidden rounded-2xl border border-line shadow-soft">
              <iframe
                title="Our location"
                src={mapSrc}
                className="h-72 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-5">
            <form onSubmit={handleSubmit} className="card space-y-16">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Name</label>
                  <input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input type="email" required className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Phone (optional)</label>
                  <input type="tel" autoComplete="off" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div>
                  <label className="label">Subject</label>
                  <input required className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="label">Message</label>
                <textarea required rows={5} className="input" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
              <button disabled={loading} className="btn-primary">
                {loading ? "Sending..." : "Send message"} <Send className="h-4 w-4" />
              </button>
            </form>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
