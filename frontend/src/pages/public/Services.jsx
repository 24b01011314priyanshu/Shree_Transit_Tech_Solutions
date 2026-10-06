import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Code2, Cloud, Brain, Smartphone, PenTool, Server, Sparkles, ChevronRight } from "lucide-react";
import api from "../../api/axios";
import PageHeader from "./PageHeader";
import Reveal from "../../components/common/Reveal";
import PageLoader from "../../components/common/PageLoader";
import EmptyState from "../../components/ui/EmptyState";
import CardSlideshow from "../../components/common/CardSlideshow";

const icons = { Code2, Cloud, Brain, Smartphone, PenTool, Server };

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/services")
      .then((res) => setServices(res.data.services))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Services"
        title="Everything you need to build and scale software"
        description="Engage us for a single feature or a full product build — every engagement is scoped around your goals."
      />
      <section className="section-y">
        <div className="container-x">
          {loading ? (
            <PageLoader />
          ) : services.length === 0 ? (
            <EmptyState icon={Sparkles} title="No services published yet" description="Check back soon." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s, i) => {
                const Icon = icons[s.icon] || Sparkles;
                return (
                  <Reveal key={s.id} delay={i * 0.05}>
                    <Link to={`/services/${s.slug}`} className="card group relative block h-full overflow-hidden">
  <CardSlideshow start={i} />
  <div className="relative z-10">
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="mt-4 text-lg font-semibold text-ink">{s.title}</h3>
    <p className="mt-2 text-sm leading-relaxed text-muted">{s.shortDescription}</p>
    {s.startingPrice && (
      <p className="mt-3 text-sm font-semibold text-ink">From <Link to={`/services/${s.slug}`} className="card group relative block h-full overflow-hidden">
  <CardSlideshow start={i} />
  <div className="relative z-10">
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="mt-4 text-lg font-semibold text-ink">{s.title}</h3>
    <p className="mt-2 text-sm leading-relaxed text-muted">{s.shortDescription}</p>
    {s.startingPrice && (
      <p className="mt-3 text-sm font-semibold text-ink">From ₹ {s.startingPrice.toLocaleString()}</p>
    )}
    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
      Learn more <ChevronRight className="h-3.5 w-3.5" />
    </span>
  </div>
</Link> {s.startingPrice.toLocaleString()}</p>
    )}
    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
      Learn more <ChevronRight className="h-3.5 w-3.5" />
    </span>
  </div>
                      
</Link>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
