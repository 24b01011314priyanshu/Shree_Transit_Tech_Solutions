import PageHeader from "./PageHeader";

export function Privacy() {
  return (
    <div>
      <PageHeader eyebrow="Legal" title="Privacy Policy" />
      <section className="section-y">
        <div className="container-x max-w-2xl space-y-5 text-sm leading-relaxed text-muted">
          <p>This is placeholder legal copy for the NovaTech demo project. Replace it with your own privacy policy before going to production.</p>
          <p>We collect only the information needed to respond to inquiries, process service requests, and operate your account — including name, email, and messages you submit through this site.</p>
          <p>We do not sell personal data to third parties. Data is stored in a PostgreSQL database and protected using industry-standard practices, including password hashing and JWT-based authentication.</p>
        </div>
      </section>
    </div>
  );
}

export function Terms() {
  return (
    <div>
      <PageHeader eyebrow="Legal" title="Terms of Service" />
      <section className="section-y">
        <div className="container-x max-w-2xl space-y-5 text-sm leading-relaxed text-muted">
          <p>This is placeholder legal copy for the NovaTech demo project. Replace it with your own terms before going to production.</p>
          <p>By using this website and creating an account, you agree to use the service responsibly and to provide accurate information when submitting requests or applications.</p>
        </div>
      </section>
    </div>
  );
}
