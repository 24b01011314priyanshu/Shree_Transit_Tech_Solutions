import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import api from "../../api/axios";
import Reveal from "../../components/common/Reveal";
import PageLoader from "../../components/common/PageLoader";

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/projects/${id}`)
      .then((res) => setProject(res.data.project))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader />;
  if (notFound || !project) {
    return (
      <div className="container-x section-y text-center">
        <p className="text-lg font-semibold text-ink">Project not found</p>
        <Link to="/projects" className="mt-4 inline-block text-brand-600 hover:underline">Back to projects</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex h-72 items-center justify-center bg-gradient-to-br from-brand-500 to-indigo-600 text-white sm:h-96">
        <span className="text-lg font-semibold uppercase tracking-widest opacity-80">{project.category}</span>
      </div>
      <section className="section-y">
        <div className="container-x grid gap-12 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <Link to="/projects" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand-600">
              <ArrowLeft className="h-4 w-4" /> All projects
            </Link>
            <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">{project.title}</h1>
            <p className="mt-5 leading-relaxed text-muted">{project.description}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="card space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Client / industry</p>
                <p className="mt-1 text-sm font-medium text-ink">{project.client || "Confidential"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Technologies</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {project.technologies.map((t) => (
                    <span key={t} className="badge bg-brand-50 text-brand-700">{t}</span>
                  ))}
                </div>
              </div>
              {project.projectUrl && (
                <a href={project.projectUrl} target="_blank" rel="noreferrer" className="btn-secondary w-full">
                  Visit live site <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
