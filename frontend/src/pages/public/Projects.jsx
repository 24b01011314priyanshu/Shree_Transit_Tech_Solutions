import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FolderKanban } from "lucide-react";
import api from "../../api/axios";
import PageHeader from "./PageHeader";
import Reveal from "../../components/common/Reveal";
import PageLoader from "../../components/common/PageLoader";
import EmptyState from "../../components/ui/EmptyState";
import { toImageUrl } from "../../utils/imageUrl";

const hasLogo = (p) => p.image && !p.image.includes("placeholder");

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    api.get("/projects").then((res) => setProjects(res.data.projects)).finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => ["All", ...new Set(projects.map((p) => p.category))], [projects]);
  const filtered = filter === "All" ? projects : projects.filter((p) => p.category === filter);

  return (
    <div>
      <PageHeader eyebrow="Portfolio" title="Case studies from recent work" description="A selection of products we've designed, built and shipped for clients." />
      <section className="section-y">
        <div className="container-x">
          {!loading && projects.length > 0 && (
            <div className="mb-10 flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setFilter(c)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                    filter === c ? "border-brand-500 bg-brand-500 text-white" : "border-line text-ink hover:border-brand-500"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <PageLoader />
          ) : filtered.length === 0 ? (
            <EmptyState icon={FolderKanban} title="No projects to show" description="Try a different filter." />
          ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              {filtered.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.06}>
                  <Link to={`/projects/${p.slug}`} className="card block h-full overflow-hidden !p-0">
                    <div className="flex h-44 flex-col items-center justify-center gap-3 bg-gradient-to-br from-brand-500 to-indigo-600 px-6 text-white">
                      {hasLogo(p) && (
                        <div className="flex h-20 w-44 items-center justify-center rounded-xl bg-white p-3 shadow-md">
                          <img
                            src={toImageUrl(p.image)}
                            alt={p.client || p.title}
                            className="max-h-full max-w-full object-contain"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}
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
          )}
        </div>
      </section>
    </div>
  );
}
