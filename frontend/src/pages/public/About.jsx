import { Link } from "react-router-dom";
import { Target, Heart, Rocket, ArrowRight } from "lucide-react";
import PageHeader from "./PageHeader";
import Reveal from "../../components/common/Reveal";
import CountUp from "../../components/common/CountUp";

const values = [
  { icon: Target, title: "Outcomes over output", desc: "We measure success by what the software achieves for your business, not lines of code shipped." },
  { icon: Heart, title: "Craft matters", desc: "Clean architecture and readable code are not optional extras — they're how we build everything." },
  { icon: Rocket, title: "Move deliberately fast", desc: "Speed comes from clear scope and good defaults, not from cutting corners." },
];

export default function About() {
  return (
    <div>
      <PageHeader
        eyebrow="About us"
        title="We build the software behind growing businesses"
        description="Shree Transit Tech Solutions is a product engineering studio. We partner with founders and product teams from first prototype to production scale."
      />

      <section className="section-y">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal type="slideRight">
            <span className="eyebrow">Our story</span>
            <h2 className="mt-3 text-3xl font-bold text-ink">Founded by engineers, still run by engineers</h2>
            <p className="mt-5 leading-relaxed text-muted">
              Shree Transit Tech Solutions is a technology services company focused on airport and transit-related technical solutions. We provide practical support across installation, testing, commissioning, maintenance, integration and troubleshooting.

Our objective is to deliver dependable technical service and support throughout the lifecycle of critical systems.
            </p>
            <p className="mt-4 leading-relaxed text-muted">
              Today we work with startups and established companies across fintech, logistics, retail and
              healthcare, building everything from customer-facing products to internal tooling that keeps
              teams moving.
            </p>
          </Reveal>
          <Reveal type="slideLeft" delay={0.1} className="grid grid-cols-2 gap-4">
            {[
              { label: "Founded", value: 2026, suffix: "" },
              { label: "Team members", value: 6, suffix: "+" },
              // { label: "Countries served", value:2 , suffix: "" },
              { label: "Avg. project rating", value: 4, suffix: ".9/5" },
            ].map((s) => (
              <div key={s.label} className="card text-center">
                <p className="text-3xl font-extrabold text-brand-600"><CountUp value={s.value} suffix={s.suffix} /></p>
                <p className="mt-1.5 text-sm text-muted">{s.label}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section-y bg-section">
        <div className="container-x">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">What we believe</span>
            <h2 className="mt-3 text-3xl font-bold text-ink">Our values</h2>
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.08} className="card text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <v.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-semibold text-ink">{v.title}</h3>
                <p className="mt-2 text-sm text-muted">{v.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-x text-center">
          <Reveal>
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">Want to work with us?</h2>
            <p className="mt-3 text-muted">We're always looking for people who care about craft.</p>
            <Link to="/careers" className="btn-primary mt-6 inline-flex">
              View open roles <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
