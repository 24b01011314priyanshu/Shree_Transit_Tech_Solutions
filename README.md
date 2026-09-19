
# NovaTech — Full-Stack Technology Company Website & Portal

A production-style full-stack web application for a technology company: a public marketing
site, a customer portal (user dashboard + service requests), and an admin panel — all backed
by a real PostgreSQL database.

> The company name "NovaTech" is a single configurable constant
> (`frontend/src/components/layout/Logo.jsx`) — rename it there to relaunch under your own brand.

---

## 1. Project overview

- **Public site**: home, about, services, service detail, projects/case studies, blog, careers,
  contact, FAQ.
- **Customer portal**: register/login, submit service requests, track request status, manage
  profile, view notifications.
- **Admin panel**: dashboard with live stats, user management, services/projects/blog CRUD,
  request triage, contact message inbox, careers/job postings and applications.
- **Auth**: JWT-based, with bcrypt password hashing, role-based access control (`USER` / `ADMIN`),
  and protected routes on both frontend and backend.
- **Database**: PostgreSQL via Prisma ORM, with migrations and seed data.

This is a real, working full stack — there are no fake buttons, no hard-coded dashboard numbers,
and no localStorage-as-a-database. Every flow (register → DB, login → JWT, request → PostgreSQL,
admin update → DB → user sees the change) is wired end-to-end.

---

## 2. Features

- User registration, login, logout, forgot/reset password, change password, profile editing
- Admin login (separate from user login) with role-based route protection
- Service catalog (admin CRUD) with public listing + detail pages
- Project/portfolio management (admin CRUD) with public case study pages
- Blog system (admin CRUD) with public listing + detail pages
- Service request workflow: user submits → admin triages → status updates flow back to the user
- Contact form → stored in DB → admin inbox (read/resolved/delete)
- Careers: admin-managed job postings, public application form, admin applicant view
- In-app notifications (request submitted / status changed)
- Responsive, animated UI (Tailwind CSS + Framer Motion), light/bright SaaS-style design
- Loading, empty, error and 404 states throughout
- Centralized error handling and consistent JSON API responses

---

## 3. Tech stack

**Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Framer Motion, Lucide icons
**Backend:** Node.js, Express, JWT, bcryptjs, Helmet, CORS, express-rate-limit, dotenv
**Database:** PostgreSQL + Prisma ORM

---

## 4. Folder structure

```
novatech/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # database models
│   │   └── seed.js            # demo data
│   ├── src/
│   │   ├── config/db.js       # Prisma client
│   │   ├── controllers/       # business logic
│   │   ├── middleware/        # auth, error handling
│   │   ├── routes/            # REST endpoints
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── uploads/                # local file storage placeholder (swap for S3 later)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/axios.js       # API client (attaches JWT)
│   │   ├── context/           # Auth + Toast contexts
│   │   ├── components/
│   │   │   ├── layout/        # Navbar, Footer, DashboardShell, Logo
│   │   │   ├── ui/            # Badge, Modal, ConfirmDialog, Pagination, EmptyState
│   │   │   └── common/        # Reveal (animations), CountUp, PageLoader, ProtectedRoute
│   │   ├── pages/
│   │   │   ├── public/  auth/  user/  admin/
│   │   │   └── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## 5. Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+ (local install, Docker container, or a hosted instance)
- Git (optional, for version control)

---

## 6. Installation

```bash
# 1. Extract the ZIP and open the folder in VS Code

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

---

## 7. PostgreSQL setup

Create a database, e.g.:

```sql
CREATE DATABASE novatech;
```

If you don't have PostgreSQL installed locally, the quickest option is Docker:

```bash
docker run --name novatech-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=novatech -p 5432:5432 -d postgres:16
```

---

## 8. Environment variables

**Backend** — copy `backend/.env.example` to `backend/.env` and fill in:

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/novatech?schema=public
JWT_SECRET=replace-with-a-long-random-string
PORT=5000
CLIENT_URL=http://localhost:5173
```

**Frontend** — copy `frontend/.env.example` to `frontend/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

Never commit real `.env` files — both are already in `.gitignore`.

---

## 9. Prisma setup & database migration

From the `backend` folder:

```bash
npx prisma generate       # generates the Prisma client
npx prisma migrate dev --name init   # creates tables in PostgreSQL
```

---

## 10. Seed the database

```bash
npx prisma db seed
```

This creates:

- **Admin login:** `admin@novatech.dev` / `Admin@123`
- **Sample user login:** `user@novatech.dev` / `User@123`
- 6 services, 4 projects, 5 blog posts, 3 job postings

> ⚠️ These are sample development credentials. Change the admin password (or delete/recreate the
> admin user) before deploying anywhere public.

---

## 11. Run the backend

```bash
cd backend
npm run dev
```

API runs at `http://localhost:5000`. Health check: `GET http://localhost:5000/api/health`.

---

## 12. Run the frontend

In a separate terminal:

```bash
cd frontend
npm run dev
```

Site runs at `http://localhost:5173`.

- Public site: `http://localhost:5173`
- User login: `http://localhost:5173/login`
- Admin login: `http://localhost:5173/admin/login`

---

## 13. Development admin login

```
URL:   http://localhost:5173/admin/login
Email: admin@novatech.dev
Pass:  Admin@123
```

---

## 14. API overview

All routes are prefixed with `/api`.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/admin-login`, `GET /auth/me`, `PATCH /auth/profile`, `PATCH /auth/change-password`, `POST /auth/forgot-password`, `POST /auth/reset-password/:token` |
| Services | `GET/POST /services`, `GET/PATCH/DELETE /services/:id` |
| Projects | `GET/POST /projects`, `GET/PATCH/DELETE /projects/:id` |
| Blogs | `GET/POST /blogs`, `GET /blogs/:slug`, `PATCH/DELETE /blogs/:id` |
| Requests | `GET/POST /requests`, `GET /requests/:id`, `PATCH /requests/:id` (admin) |
| Contact | `POST /contact`, `GET /contact` (admin), `PATCH/DELETE /contact/:id` (admin) |
| Jobs | `GET/POST /jobs`, `GET/PATCH/DELETE /jobs/:id`, `POST /jobs/:id/apply`, `GET /jobs/:id/applications` (admin) |
| Users | `GET /users` (admin), `GET/PATCH/DELETE /users/:id` (admin) |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` |
| Stats | `GET /stats` (admin dashboard metrics) |

Write endpoints for services/projects/blogs/jobs/users/requests-status/contact management require
an admin JWT. Auth is enforced server-side via middleware — not just hidden in the UI.

**Note on password reset:** there's no email service wired up for local development. The
`forgot-password` endpoint logs the reset link to the backend console and also returns it in the
response body (`devResetUrl`) so you can test the flow. Wire up a real provider (SendGrid, SES,
Postmark, etc.) before production and stop returning `devResetUrl` in the response.

---

## 15. AWS deployment architecture

```
                        ┌────────────────────┐
   Users ───────────────▶   Route 53 (DNS)    │
                        └─────────┬──────────┘
                                  │
                  ┌───────────────┴───────────────┐
                  ▼                                ▼
        ┌───────────────────┐           ┌────────────────────┐
        │ CloudFront + S3    │           │  EC2 (Node/Express) │
        │ (React build)      │           │  behind ALB/Nginx   │
        └───────────────────┘           └──────────┬──────────┘
                                                     │
                                          ┌──────────▼──────────┐
                                          │   RDS (PostgreSQL)   │
                                          └──────────────────────┘

        File uploads (resumes, images) → S3 bucket, served via CloudFront
```

- **AWS S3 + CloudFront**: build the frontend (`npm run build` in `frontend/`) and upload the
  `dist/` folder to an S3 bucket configured for static website hosting, fronted by CloudFront.
- **AWS EC2**: run the Express backend (`backend/`) with a process manager like PM2, behind
  Nginx or an Application Load Balancer for TLS termination.
- **AWS RDS**: managed PostgreSQL instance; update `DATABASE_URL` accordingly.
- **AWS S3 (uploads)**: swap the local `backend/uploads` static folder for S3 uploads using the
  `AWS_*` variables already present in `.env.example` once you wire in the AWS SDK.
- **Route 53**: point your domain at CloudFront (frontend) and the ALB/EC2 (API subdomain, e.g.
  `api.yourdomain.com`).

None of this requires paid AWS services to run locally — local development uses your own
PostgreSQL instance and the local filesystem for uploads.

---

## 16. AWS deployment instructions (high level)

1. **Database**: create an RDS PostgreSQL instance, note the connection string.
2. **Backend**: provision an EC2 instance, install Node.js, clone/copy `backend/`, set real
   environment variables, run `npx prisma migrate deploy`, then start the app with PM2
   (`pm2 start src/server.js --name novatech-api`).
3. **Reverse proxy / TLS**: put Nginx or an ALB in front of the EC2 instance; issue a TLS cert
   (ACM if using ALB, or Let's Encrypt with Nginx).
4. **Frontend**: run `npm run build` in `frontend/` with `VITE_API_URL` pointed at your API
   domain, then sync `dist/` to an S3 bucket and invalidate the CloudFront distribution on deploy.
5. **DNS**: create Route 53 records — an alias to CloudFront for the apex/`www` domain, and an
   A/ALIAS record to the ALB for the API subdomain.
6. **Secrets**: store `JWT_SECRET`, `DATABASE_URL`, and any AWS keys in environment variables or
   AWS Secrets Manager — never commit them.

---

## 17. Production checklist

- [ ] Change the seeded admin password (or remove and recreate the admin user)
- [ ] Set a strong, unique `JWT_SECRET`
- [ ] Set `NODE_ENV=production` on the backend
- [ ] Point `DATABASE_URL` at your production RDS instance and run `prisma migrate deploy`
- [ ] Wire up a real email provider for password reset (remove `devResetUrl` from the response)
- [ ] Wire up S3 for file uploads (resumes, project/blog images) instead of local storage
- [ ] Set `CLIENT_URL` to your production frontend domain (for CORS)
- [ ] Enable HTTPS everywhere (CloudFront + ALB/Nginx with valid certificates)
- [ ] Review and tighten the rate limiter in `backend/src/app.js` for your expected traffic
- [ ] Set up database backups (RDS automated backups)
- [ ] Set up basic monitoring/alerting (CloudWatch, or your preferred tool)

---

## 18. Scope notes

Everything listed above is fully implemented and functional end-to-end against a real database.
A few areas were intentionally kept simple so the project stays runnable out of the box, and are
called out here rather than left as silent gaps:

- **File uploads** (resumes, project/blog images) use URL fields rather than a wired-up upload
  pipeline, since that requires real AWS credentials. The `AWS_*` variables and `backend/uploads`
  static route are in place as the integration point — swap in the AWS SDK's S3 client when
  you're ready to go live.
- **Password reset emails** are logged to the console / returned in the API response instead of
  actually being emailed, since no SMTP/email provider is configured for local dev (see section 14).
- **Charts** on the admin dashboard are built with lightweight custom progress bars rather than a
  charting library, to keep the bundle small — swap in `recharts` or `chart.js` if you want richer
  visualizations.

---

## 19. Troubleshooting

- **`@prisma/client did not initialize` error**: run `npx prisma generate` inside `backend/`.
- **CORS errors in the browser**: make sure `CLIENT_URL` in `backend/.env` matches the URL the
  frontend is actually running on.
- **401 errors right after login**: check that `JWT_SECRET` is set in `backend/.env` and that the
  frontend's `VITE_API_URL` points at the right backend port.
- **Migration fails to connect**: verify PostgreSQL is running and `DATABASE_URL` credentials are
  correct (`psql` or a GUI client like TablePlus/DBeaver can confirm connectivity).

