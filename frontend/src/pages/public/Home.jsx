import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight, Code2, Cloud, Brain, Smartphone, PenTool, Server,
  CheckCircle2, Sparkles, Users, Award, Clock, Quote, ChevronRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import api from "../../api/axios";
import Reveal from "../../components/common/Reveal";
import CountUp from "../../components/common/CountUp";

const icons = { Code2, Cloud, Brain, Smartphone, PenTool, Server };

const whyUs = [
  { icon: Award, title: "Senior-only team", desc: "Every project is staffed by engineers with 5+ years of production experience." },
  { icon: Clock, title: "Predictable delivery", desc: "Fixed milestones and weekly demos, so you always know where things stand." },
  { icon: Users, title: "Direct access to engineers", desc: "You talk to the people building your product, not just account managers." },
  { icon: Sparkles, title: "Built to scale", desc: "Architecture decisions are made for where your product is headed, not just where it is today." },
];

const process = [
  { step: "01", title: "Discovery", desc: "We map your goals, users and technical constraints before writing a line of code." },
  { step: "02", title: "Design", desc: "Wireframes and prototypes you can react to, refined until the direction feels right." },
  { step: "03", title: "Build", desc: "Agile sprints with weekly demos, so progress is visible from day one." },
  { step: "04", title: "Launch & support", desc: "Production deployment, monitoring, and an ongoing support plan." },
];

const testimonials = [
  { name: "Priya Sharma", role: "COO, Fintech SaaS", quote: "NovaTech rebuilt our monitoring dashboard in eight weeks and it has not gone down since launch." },
  { name: "David Chen", role: "Founder, Retail Co.", quote: "Our checkout conversion went up over 30% after the redesign. The team communicated clearly at every step." },
  { name: "Amara Okafor", role: "Head of Ops, Logistics", quote: "The AI support system paid for itself within the first quarter. Genuinely useful engineering, not hype." },
];

const techStack = ["FIDS", "Node.js", "PostgreSQL", "AWS", "Docker", "TypeScript", "Next.js", "Tailwind CSS"];

export default function Home() {
  const [services, setServices] = useState([]);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    api.get("/services").then((res) => setServices(res.data.services.slice(0, 6))).catch(() => {});
    api.get("/projects").then((res) => setProjects(res.data.projects.filter((p) => p.featured).slice(0, 3))).catch(() => {});
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_0%,#eff6ff,transparent_50%)]" />
        <div className="container-x relative grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-2">
          <div>
            <Reveal type="slideRight">
              <span className="eyebrow">WEB · Mobile · Cloud · AI</span>
              <h1 className="mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Building Digital Products That Move Businesses Forward
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
                <b>Shree Transit Tech Solutions</b> partners with founders and product teams to design, build and scale software —
                from the first prototype to systems handling millions of requests.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/contact" className="btn-primary">
                  Start a project <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/projects" className="btn-secondary">
                  View our work
                </Link>
              </div>
              <div className="mt-10 flex items-center gap-6 text-sm text-muted">
                <div className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-brand-500" /> 120+ projects shipped</div>
                <div className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-brand-500" /> 98% client retention</div>
              </div>
            </Reveal>
          </div>

          <Reveal type="scaleIn" delay={0.1}>
            <div className="relative mx-auto max-w-md">
              <div className="animate-floaty rounded-2xl border border-line bg-white p-5 shadow-card">
                <div className="mb-4 flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                </div>
                <div className="space-y-2.5 font-mono text-xs">
                  <p className="text-brand-600">const <span className="text-ink">product</span> = {"{"}</p>
                  <p className="pl-4 text-muted">status: <span className="text-emerald-600">'shipping'</span>,</p>
                  <p className="pl-4 text-muted">uptime: <span className="text-emerald-600">'99.98%'</span>,</p>
                  <p className="pl-4 text-muted">team: <span className="text-brand-600">'NovaTech'</span></p>
                  <p className="text-brand-600">{"}"}</p>
                </div>
              </div>
              <div className="absolute -right-6 -top-6 flex h-24 w-24 -rotate-6 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-card animate-floaty" style={{ animationDelay: "1.5s" }}>
                <Sparkles className="h-8 w-8" />
              </div>
              <div className="absolute -bottom-8 -left-6 rounded-xl border border-line bg-white px-4 py-3 shadow-card">
                <p className="text-xs text-muted">Deployment</p>
                <p className="text-sm font-semibold text-emerald-600">● Live</p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* trusted by */}
        <div className="border-y border-line bg-section/60 py-8">
          <div className="container-x">
            <p className="mb-5 text-center text-xs font-semibold uppercase tracking-widest text-muted">
              Technologies we build with
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
              {techStack.map((t) => (
                <span key={t} className="text-sm font-semibold text-ink/50">{t}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="section-y">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal type="slideRight">
            <span className="eyebrow">About NovaTech</span>
            <h2 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">
              A product studio for teams that need to move fast without breaking things
            </h2>
            <p className="mt-5 leading-relaxed text-muted">
              We're a team of engineers, designers and cloud architects who partner with startups and
              growing companies to build software that actually holds up in production. No templated
              builds, no black-box hand-offs — just a small senior team embedded with yours.
            </p>
            <ul className="mt-6 space-y-3">
              {["Full-stack teams available from week one", "Transparent, fixed-scope pricing", "Infrastructure built for real scale"].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-ink">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /> {item}
                </li>
              ))}
            </ul>
            <Link to="/about" className="mt-7 inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:underline">
              Learn more about us <ChevronRight className="h-4 w-4" />
            </Link>
          </Reveal>
          <Reveal type="slideLeft" delay={0.1}>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Projects delivered", value: 120, suffix: "+" },
                { label: "Client retention", value: 98, suffix: "%" },
                { label: "Engineers on team", value: 24, suffix: "" },
                { label: "Avg. uptime", value: 99, suffix: ".9%" },
              ].map((s) => (
                <div key={s.label} className="card text-center">
                  <p className="text-3xl font-extrabold text-brand-600">
                    <CountUp value={s.value} suffix={s.suffix} />
                  </p>
                  <p className="mt-1.5 text-sm text-muted">{s.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* SERVICES */}
      <section className="section-y bg-section">
        <div className="container-x">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">What we do</span>
            <h2 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">Services built around your roadmap</h2>
            <p className="mt-4 text-muted">From a single feature to a full platform rebuild, we scope the engagement to what you actually need.</p>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => {
              const Icon = icons[s.icon] || Sparkles;
              return (
                <Reveal key={s.id} delay={i * 0.06}>
                  <Link to={`/services/${s.slug}`} className="card block h-full">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-ink">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{s.shortDescription}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                      Learn more <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="section-y">
        <div className="container-x">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Why choose us</span>
            <h2 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">Engineering you can hand real problems to</h2>
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyUs.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.06} className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-soft">
                  <w.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-semibold text-ink">{w.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{w.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      {projects.length > 0 && (
        <section className="section-y bg-section">
          <div className="container-x">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="eyebrow">Case studies</span>
                <h2 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">Recent work</h2>
              </div>
              <Link to="/projects" className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:underline">
                View all projects <ChevronRight className="h-4 w-4" />
              </Link>
            </Reveal>
            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {projects.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.08}>
                  <Link to={`/projects/${p.slug}`} className="card block h-full overflow-hidden !p-0">
                    <div className="flex h-44 items-center justify-center bg-gradient-to-br from-brand-500 to-indigo-600 text-white">
                      <span className="text-sm font-semibold uppercase tracking-widest opacity-80">{p.category}</span>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-ink">{p.title}</h3>
                      <p className="mt-2 line-clamp-2 text-sm text-muted">{p.description}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {p.technologies.slice(0, 3).map((t) => (
                          <span key={t} className="badge bg-brand-50 text-brand-700">{t}</span>
                        ))}
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PROCESS */}
      <section className="section-y">
        <div className="container-x">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">How we work</span>
            <h2 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">A process built for visibility</h2>
          </Reveal>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((p, i) => (
              <Reveal key={p.step} delay={i * 0.08} className="relative">
                <span className="text-5xl font-extrabold text-brand-100">{p.step}</span>
                <h3 className="mt-2 text-lg font-semibold text-ink">{p.title}</h3>
                <p className="mt-2 text-sm text-muted">{p.desc}</p>
                {i < process.length - 1 && (
                  <ChevronRight className="absolute -right-4 top-6 hidden h-5 w-5 text-line lg:block" />
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section-y bg-section">
        <div className="container-x">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Testimonials</span>
            <h2 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">What clients say</h2>
          </Reveal>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.08} className="card">
                <Quote className="h-6 w-6 text-brand-200" />
                <p className="mt-4 text-sm leading-relaxed text-ink">"{t.quote}"</p>
                <div className="mt-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white">
                    {t.name[0]}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{t.name}</p>
                    <p className="text-xs text-muted">{t.role}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-y">
        <div className="container-x">
          <Reveal className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-indigo-700 px-8 py-16 text-center shadow-card sm:px-16">
            <div className="pointer-events-none absolute inset-0 animate-gradientMove bg-[linear-gradient(120deg,rgba(255,255,255,0.08),rgba(255,255,255,0)_40%)] bg-[length:200%_200%]" />
            <h2 className="relative text-3xl font-bold text-white sm:text-4xl">Have a project in mind?</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-white/80">
              Tell us what you're building. We'll get back to you within one business day with next steps.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-4">
              <Link to="/contact" className="btn bg-white text-brand-700 hover:bg-white/90">
                Get in touch <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/services" className="btn border border-white/30 text-white hover:bg-white/10">
                Explore services
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
