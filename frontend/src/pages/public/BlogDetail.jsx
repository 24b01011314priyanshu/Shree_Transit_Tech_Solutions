import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../../api/axios";
import Reveal from "../../components/common/Reveal";
import PageLoader from "../../components/common/PageLoader";

export default function BlogDetail() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/blogs/${slug}`)
      .then((res) => setBlog(res.data.blog))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <PageLoader />;
  if (notFound || !blog) {
    return (
      <div className="container-x section-y text-center">
        <p className="text-lg font-semibold text-ink">Post not found</p>
        <Link to="/blog" className="mt-4 inline-block text-brand-600 hover:underline">Back to blog</Link>
      </div>
    );
  }

  return (
    <article className="section-y">
      <div className="container-x max-w-3xl">
        <Reveal>
          <Link to="/blog" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand-600">
            <ArrowLeft className="h-4 w-4" /> All posts
          </Link>
          <span className="badge bg-brand-50 text-brand-700">{blog.category}</span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight text-ink sm:text-4xl">{blog.title}</h1>
          <div className="mt-4 flex items-center gap-3 text-sm text-muted">
            <span>{blog.author?.name}</span>
            <span>·</span>
            <span>{new Date(blog.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</span>
          </div>
          <p className="mt-8 whitespace-pre-line text-base leading-relaxed text-ink/85">{blog.content}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {blog.tags.map((t) => (
              <span key={t} className="badge bg-section text-muted border border-line">#{t}</span>
            ))}
          </div>
        </Reveal>
      </div>
    </article>
  );
}
