const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const userPassword = await bcrypt.hash("User@123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@novatech.dev" },
    update: {},
    create: {
      name: "NovaTech Admin",
      email: "admin@novatech.dev",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "user@novatech.dev" },
    update: {},
    create: {
      name: "Sample User",
      email: "user@novatech.dev",
      password: userPassword,
      role: "USER",
    },
  });

  const services = [
    {
      title: "Web Development",
      slug: "web-development",
      shortDescription: "Fast, scalable websites and web apps built with modern frameworks.",
      fullDescription:
        "We design and build responsive, high-performance web applications using React, Node.js and cloud-native infrastructure, tailored to your business goals.",
      icon: "Code2",
      features: ["Custom web apps", "E-commerce platforms", "Performance optimization", "SEO-friendly builds"],
      startingPrice: 2500,
    },
    {
      title: "Cloud Solutions",
      slug: "cloud-solutions",
      shortDescription: "Migrate, scale and secure your infrastructure on AWS.",
      fullDescription:
        "From lift-and-shift migrations to fully managed cloud-native architectures, we help you run reliable infrastructure on AWS with cost efficiency in mind.",
      icon: "Cloud",
      features: ["Cloud migration", "Auto-scaling architecture", "Cost optimization", "24/7 monitoring"],
      startingPrice: 3000,
    },
    {
      title: "AI & Automation",
      slug: "ai-automation",
      shortDescription: "Practical AI features and workflow automation for your product.",
      fullDescription:
        "We integrate large language models, recommendation systems, and process automation to help your team move faster and serve customers better.",
      icon: "Brain",
      features: ["LLM integrations", "Workflow automation", "Predictive analytics", "Custom AI models"],
      startingPrice: 4000,
    },
    {
      title: "Mobile App Development",
      slug: "mobile-app-development",
      shortDescription: "Native-quality iOS and Android apps from a single codebase.",
      fullDescription:
        "We build cross-platform mobile applications with React Native, focused on smooth performance and a native look and feel.",
      icon: "Smartphone",
      features: ["iOS & Android", "Push notifications", "Offline support", "App store deployment"],
      startingPrice: 3500,
    },
    {
      title: "UI/UX Design",
      slug: "ui-ux-design",
      shortDescription: "Interfaces people enjoy using, backed by research.",
      fullDescription:
        "Our design team creates intuitive, accessible interfaces through user research, wireframing, prototyping, and iterative testing.",
      icon: "PenTool",
      features: ["User research", "Wireframes & prototypes", "Design systems", "Usability testing"],
      startingPrice: 1800,
    },
    {
      title: "DevOps & Infrastructure",
      slug: "devops-infrastructure",
      shortDescription: "CI/CD pipelines and infrastructure you can trust.",
      fullDescription:
        "We set up automated deployment pipelines, container orchestration, and monitoring so your team can ship confidently and often.",
      icon: "Server",
      features: ["CI/CD pipelines", "Docker & Kubernetes", "Infrastructure as code", "Monitoring & alerting"],
      startingPrice: 2800,
    },
  ];

  for (const s of services) {
    await prisma.service.upsert({ where: { slug: s.slug }, update: {}, create: s });
  }

  const projects = [
    {
      title: "Cloud Monitoring Platform",
      slug: "cloud-monitoring-platform",
      description:
        "A real-time infrastructure monitoring dashboard processing over 2 million metrics per day for a mid-size SaaS company.",
      category: "Cloud Solutions",
      technologies: ["React", "Node.js", "PostgreSQL", "AWS", "Grafana"],
      client: "Fintech SaaS",
      featured: true,
    },
    {
      title: "E-Commerce Platform",
      slug: "ecommerce-platform",
      description:
        "A headless e-commerce storefront with a custom checkout flow, resulting in a 34% increase in conversion rate.",
      category: "Web Development",
      technologies: ["React", "Next.js", "Stripe", "PostgreSQL"],
      client: "Retail",
      featured: true,
    },
    {
      title: "AI Customer Support System",
      slug: "ai-customer-support-system",
      description:
        "An AI-assisted support desk that auto-triages tickets and drafts responses, cutting first-response time by 60%.",
      category: "AI & Automation",
      technologies: ["Python", "LLM APIs", "React", "PostgreSQL"],
      client: "Logistics",
      featured: true,
    },
    {
      title: "Business Analytics Dashboard",
      slug: "business-analytics-dashboard",
      description:
        "A unified analytics dashboard consolidating data from five internal tools into one reporting layer for leadership.",
      category: "Web Development",
      technologies: ["React", "Node.js", "Chart.js", "PostgreSQL"],
      client: "Manufacturing",
      featured: false,
    },
  ];

  for (const p of projects) {
    await prisma.project.upsert({ where: { slug: p.slug }, update: {}, create: p });
  }

  const blogs = [
    {
      title: "5 Signs Your Infrastructure Is Ready for the Cloud",
      slug: "signs-infrastructure-ready-for-cloud",
      excerpt: "How to know when migrating to AWS will actually pay off for your team.",
      content:
        "Moving to the cloud is not always the right first step for every company. In this article we walk through the operational and cost signals that indicate a migration will pay off, including scaling bottlenecks, rising maintenance overhead, and unpredictable traffic patterns. We also cover a practical checklist to assess readiness before committing budget to a migration project.",
      category: "Cloud Computing",
      tags: ["AWS", "Cloud", "Infrastructure"],
    },
    {
      title: "Where LLMs Actually Help Inside a Product",
      slug: "where-llms-actually-help-inside-a-product",
      excerpt: "A grounded look at practical AI features versus hype.",
      content:
        "Large language models are powerful, but not every feature benefits from one. This post breaks down where LLMs create real value inside a product today: support triage, internal search, drafting assistance, and structured data extraction. We also cover where teams commonly over-apply AI and end up with a worse user experience than a simple rule-based system.",
      category: "AI",
      tags: ["AI", "Product", "LLM"],
    },
    {
      title: "Building a Design System That Actually Gets Used",
      slug: "building-a-design-system-that-gets-used",
      excerpt: "Why most design systems stall, and what makes one stick.",
      content:
        "Many design systems are built once and abandoned within a year. We share what we have learned from building design systems for client products, including how to involve engineers early, keep documentation close to the code, and treat the system as a product with its own roadmap rather than a one-time deliverable.",
      category: "Web Development",
      tags: ["Design", "Frontend"],
    },
    {
      title: "A Practical Guide to API Rate Limiting",
      slug: "practical-guide-to-api-rate-limiting",
      excerpt: "Protecting your backend without frustrating legitimate users.",
      content:
        "Rate limiting is one of the simplest ways to protect a backend from abuse, but getting the thresholds wrong can block real users. This guide covers token bucket versus fixed window strategies, how to communicate limits to API consumers, and how we approach rate limiting for client projects at different traffic scales.",
      category: "Cybersecurity",
      tags: ["Security", "Backend"],
    },
    {
      title: "CI/CD Pipelines That Don't Slow Teams Down",
      slug: "ci-cd-pipelines-that-dont-slow-teams-down",
      excerpt: "Balancing safety checks with fast iteration speed.",
      content:
        "A slow CI/CD pipeline quietly kills team velocity. We explain how we structure pipelines with parallel test stages, caching strategies, and staged rollouts so teams get fast feedback without sacrificing deployment safety.",
      category: "DevOps",
      tags: ["DevOps", "CI/CD"],
    },
  ];

  for (const b of blogs) {
    await prisma.blog.upsert({
      where: { slug: b.slug },
      update: {},
      create: { ...b, authorId: admin.id },
    });
  }

  const jobs = [
    {
      title: "Senior Full-Stack Engineer",
      slug: "senior-full-stack-engineer",
      department: "Engineering",
      location: "Remote",
      type: "Full-time",
      description:
        "We're looking for a senior full-stack engineer comfortable across React, Node.js and PostgreSQL to help lead client projects.",
    },
    {
      title: "Product Designer",
      slug: "product-designer",
      department: "Design",
      location: "Remote",
      type: "Full-time",
      description:
        "Join our design team to shape interfaces for client SaaS products, from research through to high-fidelity prototypes.",
    },
    {
      title: "DevOps Engineer",
      slug: "devops-engineer",
      department: "Engineering",
      location: "Remote",
      type: "Contract",
      description:
        "Help us build and maintain CI/CD pipelines and cloud infrastructure for client applications on AWS.",
    },
  ];

  for (const j of jobs) {
    await prisma.job.upsert({ where: { slug: j.slug }, update: {}, create: j });
  }

  console.log("Seeding complete.");
  console.log("Admin login -> email: admin@novatech.dev / password: Admin@123");
  console.log("User login  -> email: user@novatech.dev  / password: User@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
