const express = require("express");
const { submitMessage, getMessages, updateMessage, deleteMessage } = require("../controllers/contactController");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.post("/", submitMessage);
router.get("/", protect, adminOnly, getMessages);
router.patch("/:id", protect, adminOnly, updateMessage);
router.delete("/:id", protect, adminOnly, deleteMessage);

module.exports = router;
