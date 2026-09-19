const express = require("express");
const { getAdminStats } = require("../controllers/statsController");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, adminOnly, getAdminStats);

module.exports = router;
