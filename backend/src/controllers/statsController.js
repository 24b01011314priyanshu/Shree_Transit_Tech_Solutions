const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

const getAdminStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    newUsers,
    totalRequests,
    pendingRequests,
    activeProjects,
    completedRequests,
    totalMessages,
    totalBlogs,
    requestsByStatus,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "USER" } }),
    prisma.user.count({
      where: { role: "USER", createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
    }),
    prisma.serviceRequest.count(),
    prisma.serviceRequest.count({ where: { status: "PENDING" } }),
    prisma.project.count({ where: { published: true } }),
    prisma.serviceRequest.count({ where: { status: "COMPLETED" } }),
    prisma.contactMessage.count(),
    prisma.blog.count(),
    prisma.serviceRequest.groupBy({ by: ["status"], _count: { status: true } }),
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      newUsers,
      totalRequests,
      pendingRequests,
      activeProjects,
      completedRequests,
      totalMessages,
      totalBlogs,
      requestsByStatus: requestsByStatus.map((r) => ({ status: r.status, count: r._count.status })),
    },
  });
});

module.exports = { getAdminStats };
