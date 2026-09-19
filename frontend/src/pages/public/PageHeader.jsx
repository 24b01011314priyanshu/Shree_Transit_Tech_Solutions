import Reveal from "../../components/common/Reveal";

export default function PageHeader({ eyebrow, title, description }) {
  return (
    <section className="border-b border-line bg-section">
      <div className="container-x py-16 text-center sm:py-20">
        <Reveal>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1 className="mx-auto mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
          {description && <p className="mx-auto mt-4 max-w-xl text-muted">{description}</p>}
        </Reveal>
      </div>
    </section>
  );
}
