const express = require("express");
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  applyToJob,
  getApplications,
} = require("../controllers/jobController");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.get("/", getJobs);
router.get("/:id", getJobById);
router.post("/", protect, adminOnly, createJob);
router.patch("/:id", protect, adminOnly, updateJob);
router.delete("/:id", protect, adminOnly, deleteJob);
router.post("/:id/apply", applyToJob);
router.get("/:id/applications", protect, adminOnly, getApplications);

module.exports = router;
