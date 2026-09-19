const slugify = require("slugify");
const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

const getBlogs = asyncHandler(async (req, res) => {
  const isAdmin = req.user && req.user.role === "ADMIN";
  const blogs = await prisma.blog.findMany({
    where: isAdmin ? {} : { published: true },
    orderBy: { createdAt: "desc" },
    include: { author: { select: { name: true } } },
  });
  res.json({ success: true, blogs });
});

const getBlogBySlug = asyncHandler(async (req, res) => {
  const blog = await prisma.blog.findUnique({
    where: { slug: req.params.slug },
    include: { author: { select: { name: true } } },
  });
  if (!blog) return res.status(404).json({ success: false, message: "Blog post not found" });
  res.json({ success: true, blog });
});

const createBlog = asyncHandler(async (req, res) => {
  const { title, excerpt, content, featuredImage, category, tags, published } = req.body;
  const slug = slugify(title, { lower: true, strict: true });
  const blog = await prisma.blog.create({
    data: {
      title,
      slug,
      excerpt,
      content,
      featuredImage,
      category,
      tags: tags || [],
      published: published === undefined ? true : !!published,
      authorId: req.user.id,
    },
  });
  res.status(201).json({ success: true, blog });
});

const updateBlog = asyncHandler(async (req, res) => {
  const { title, excerpt, content, featuredImage, category, tags, published } = req.body;
  const data = { excerpt, content, featuredImage, category, tags, published };
  if (title) {
    data.title = title;
    data.slug = slugify(title, { lower: true, strict: true });
  }
  const blog = await prisma.blog.update({ where: { id: req.params.id }, data });
  res.json({ success: true, blog });
});

const deleteBlog = asyncHandler(async (req, res) => {
  await prisma.blog.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "Blog post deleted" });
});

module.exports = { getBlogs, getBlogBySlug, createBlog, updateBlog, deleteBlog };
