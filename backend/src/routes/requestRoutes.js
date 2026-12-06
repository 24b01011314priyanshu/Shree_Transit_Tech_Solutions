const express = require("express");
const {
  getRequests,
  getRequestById,
  createRequest,
  updateRequestStatus,
  confirmComplete,
  reopenRequest,
  cancelRequest,
  exportRequests,
  exportOneRequest,
} = require("../controllers/requestController");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, getRequests);
// "/export" ko "/:id" se PEHLE rakhna zaroori hai, warna "export" ko id samajh liya jayega
router.get("/export", protect, exportRequests);
router.get("/:id", protect, getRequestById);
router.get("/:id/export", protect, exportOneRequest);
router.post("/", protect, createRequest);
router.patch("/:id", protect, adminOnly, updateRequestStatus);

// User-controlled actions (owner check controller ke andar hai)
router.post("/:id/confirm", protect, confirmComplete);
router.post("/:id/reopen", protect, reopenRequest);
router.post("/:id/cancel", protect, cancelRequest);

module.exports = router;
