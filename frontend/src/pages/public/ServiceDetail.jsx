import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Reveal from "../../components/common/Reveal";
import PageLoader from "../../components/common/PageLoader";

const icons = {};

export default function ServiceDetail() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    api
      .get(`/services/${id}`)
      .then((res) => setService(res.data.service))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader />;
  if (notFound || !service) {
    return (
      <div className="container-x section-y text-center">
        <p className="text-lg font-semibold text-ink">Service not found</p>
        <Link to="/services" className="mt-4 inline-block text-brand-600 hover:underline">Back to services</Link>
      </div>
    );
  }

  function handleRequest() {
    if (!user) return navigate("/login");
    navigate(`/dashboard/requests/new?service=${service.id}`);
  }

  return (
    <div>
      <section className="border-b border-line bg-section">
        <div className="container-x py-16">
          <Reveal>
            <Link to="/services" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand-600">
              <ArrowLeft className="h-4 w-4" /> All services
            </Link>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white">
              <Sparkles className="h-7 w-7" />
            </div>
            <h1 className="mt-5 text-3xl font-extrabold text-ink sm:text-4xl">{service.title}</h1>
            <p className="mt-4 max-w-2xl text-muted">{service.shortDescription}</p>
          </Reveal>
        </div>
      </section>

      <section className="section-y">
        <div className="container-x grid gap-12 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <h2 className="text-xl font-bold text-ink">Overview</h2>
            <p className="mt-4 leading-relaxed text-muted">{service.fullDescription}</p>

            <h2 className="mt-10 text-xl font-bold text-ink">What's included</h2>
            <ul className="mt-4 space-y-3">
              {service.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-ink">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /> {f}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="card sticky top-24">
              {service.startingPrice && (
                <p className="text-sm text-muted">
                  Starting from <span className="text-2xl font-extrabold text-ink">${service.startingPrice.toLocaleString()}</span>
                </p>
              )}
              <p className="mt-2 text-sm text-muted">Final pricing depends on project scope.</p>
              <button onClick={handleRequest} className="btn-primary mt-5 w-full">
                Request this service <ArrowRight className="h-4 w-4" />
              </button>
              <Link to="/contact" className="btn-secondary mt-3 w-full">
                Ask a question
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
