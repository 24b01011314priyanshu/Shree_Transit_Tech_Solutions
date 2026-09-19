const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

const submitMessage = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, message: "Name, email, subject and message are required" });
  }
  const contactMessage = await prisma.contactMessage.create({
    data: { name, email, phone, subject, message },
  });
  res.status(201).json({ success: true, message: "Message sent. We will get back to you soon.", contactMessage });
});

const getMessages = asyncHandler(async (req, res) => {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  res.json({ success: true, messages });
});

const updateMessage = asyncHandler(async (req, res) => {
  const { isRead, isResolved } = req.body;
  const contactMessage = await prisma.contactMessage.update({
    where: { id: req.params.id },
    data: { isRead, isResolved },
  });
  res.json({ success: true, contactMessage });
});

const deleteMessage = asyncHandler(async (req, res) => {
  await prisma.contactMessage.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "Message deleted" });
});

module.exports = { submitMessage, getMessages, updateMessage, deleteMessage };
