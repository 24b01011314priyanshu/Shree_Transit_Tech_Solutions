import { useState } from "react";
import { ChevronDown } from "lucide-react";
import PageHeader from "./PageHeader";
import Reveal from "../../components/common/Reveal";

const faqs = [
  { q: "How long does a typical project take?", a: "Most projects range from 6 to 16 weeks depending on scope. We'll give you a concrete timeline after the discovery phase." },
  { q: "Do you work with early-stage startups?", a: "Yes — a significant part of our work is helping early-stage teams get their first product to market." },
  { q: "What does pricing look like?", a: "We scope projects with a fixed budget wherever possible, based on discovery findings. Ongoing work can be billed on a retainer." },
  { q: "Can you take over an existing codebase?", a: "Yes. We regularly do audits and take over projects from other agencies or in-house teams." },
  { q: "Do you provide ongoing support after launch?", a: "Yes, we offer support and maintenance plans, including monitoring, bug fixes, and incremental feature work." },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);
  return (
    <div>
      <PageHeader eyebrow="FAQ" title="Frequently asked questions" />
      <section className="section-y">
        <div className="container-x max-w-2xl">
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={i * 0.04} className="rounded-2xl border border-line bg-white">
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left"
                >
                  <span className="font-medium text-ink">{f.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-muted transition-transform ${open === i ? "rotate-180" : ""}`} />
                </button>
                {open === i && <p className="px-5 pb-4 text-sm text-muted">{f.a}</p>}
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
