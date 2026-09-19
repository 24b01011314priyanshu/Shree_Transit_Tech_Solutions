const express = require("express");
const {
  getRequests,
  getRequestById,
  createRequest,
  updateRequestStatus,
} = require("../controllers/requestController");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, getRequests);
router.get("/:id", protect, getRequestById);
router.post("/", protect, createRequest);
router.patch("/:id", protect, adminOnly, updateRequestStatus);

module.exports = router;
