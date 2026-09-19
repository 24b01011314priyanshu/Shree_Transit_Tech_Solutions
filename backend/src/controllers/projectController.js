const slugify = require("slugify");
const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

const getProjects = asyncHandler(async (req, res) => {
  const isAdmin = req.user && req.user.role === "ADMIN";
  const projects = await prisma.project.findMany({
    where: isAdmin ? {} : { published: true },
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, projects });
});

const getProjectById = asyncHandler(async (req, res) => {
  const project = await prisma.project.findFirst({
    where: { OR: [{ id: req.params.id }, { slug: req.params.id }] },
  });
  if (!project) return res.status(404).json({ success: false, message: "Project not found" });
  res.json({ success: true, project });
});

const createProject = asyncHandler(async (req, res) => {
  const { title, description, category, technologies, client, image, projectUrl, featured, published } = req.body;
  const slug = slugify(title, { lower: true, strict: true });
  const project = await prisma.project.create({
    data: {
      title,
      slug,
      description,
      category,
      technologies: technologies || [],
      client,
      image,
      projectUrl,
      featured: !!featured,
      published: published === undefined ? true : !!published,
    },
  });
  res.status(201).json({ success: true, project });
});

const updateProject = asyncHandler(async (req, res) => {
  const { title, description, category, technologies, client, image, projectUrl, featured, published } = req.body;
  const data = { description, category, technologies, client, image, projectUrl, featured, published };
  if (title) {
    data.title = title;
    data.slug = slugify(title, { lower: true, strict: true });
  }
  const project = await prisma.project.update({ where: { id: req.params.id }, data });
  res.json({ success: true, project });
});

const deleteProject = asyncHandler(async (req, res) => {
  await prisma.project.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "Project deleted" });
});

module.exports = { getProjects, getProjectById, createProject, updateProject, deleteProject };
