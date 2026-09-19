const slugify = require("slugify");
const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

const getJobs = asyncHandler(async (req, res) => {
  const isAdmin = req.user && req.user.role === "ADMIN";
  const jobs = await prisma.job.findMany({
    where: isAdmin ? {} : { isActive: true },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { applications: true } } },
  });
  res.json({ success: true, jobs });
});

const getJobById = asyncHandler(async (req, res) => {
  const job = await prisma.job.findFirst({ where: { OR: [{ id: req.params.id }, { slug: req.params.id }] } });
  if (!job) return res.status(404).json({ success: false, message: "Job not found" });
  res.json({ success: true, job });
});

const createJob = asyncHandler(async (req, res) => {
  const { title, department, location, type, description } = req.body;
  const slug = slugify(title, { lower: true, strict: true });
  const job = await prisma.job.create({ data: { title, slug, department, location, type, description } });
  res.status(201).json({ success: true, job });
});

const updateJob = asyncHandler(async (req, res) => {
  const { title, department, location, type, description, isActive } = req.body;
  const data = { department, location, type, description, isActive };
  if (title) {
    data.title = title;
    data.slug = slugify(title, { lower: true, strict: true });
  }
  const job = await prisma.job.update({ where: { id: req.params.id }, data });
  res.json({ success: true, job });
});

const deleteJob = asyncHandler(async (req, res) => {
  await prisma.job.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "Job posting deleted" });
});

const applyToJob = asyncHandler(async (req, res) => {
  const { name, email, phone, coverLetter, resumeUrl } = req.body;
  if (!name || !email) {
    return res.status(400).json({ success: false, message: "Name and email are required" });
  }
  const application = await prisma.jobApplication.create({
    data: { jobId: req.params.id, name, email, phone, coverLetter, resumeUrl },
  });
  res.status(201).json({ success: true, message: "Application submitted successfully", application });
});

const getApplications = asyncHandler(async (req, res) => {
  const applications = await prisma.jobApplication.findMany({
    where: { jobId: req.params.id },
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, applications });
});

module.exports = { getJobs, getJobById, createJob, updateJob, deleteJob, applyToJob, getApplications };
