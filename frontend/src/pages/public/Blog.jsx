import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Newspaper, ArrowRight } from "lucide-react";
import api from "../../api/axios";
import PageHeader from "./PageHeader";
import Reveal from "../../components/common/Reveal";
import PageLoader from "../../components/common/PageLoader";
import EmptyState from "../../components/ui/EmptyState";

export default function Blog() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/blogs").then((res) => setBlogs(res.data.blogs)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader eyebrow="Blog" title="Notes on building software" description="Engineering write-ups, product thinking, and what we're learning along the way." />
      <section className="section-y">
        <div className="container-x">
          {loading ? (
            <PageLoader />
          ) : blogs.length === 0 ? (
            <EmptyState icon={Newspaper} title="No posts published yet" description="Check back soon." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {blogs.map((b, i) => (
                <Reveal key={b.id} delay={i * 0.05}>
                  <Link to={`/blog/${b.slug}`} className="card block h-full">
                    <span className="badge bg-brand-50 text-brand-700">{b.category}</span>
                    <h3 className="mt-4 text-lg font-semibold leading-snug text-ink">{b.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm text-muted">{b.excerpt}</p>
                    <div className="mt-4 flex items-center justify-between text-xs text-muted">
                      <span>{b.author?.name}</span>
                      <span>{new Date(b.createdAt).toLocaleDateString()}</span>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                      Read post <ArrowRight className="h-3.5 w-3.5" />
                    </span>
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
