import { Notification } from "../models/index.js";

export const listMine = async (req, res) => {
  const notifications = await Notification.findAll({
    where: { user_id: req.user.id },
    order: [["createdAt", "DESC"]],
  });
  res.json({ success: true, data: notifications });
};

export const markRead = async (req, res) => {
  const notification = await Notification.findOne({ where: { id: req.params.id, user_id: req.user.id } });
  if (!notification) return res.status(404).json({ success: false, message: "Notification not found" });

  await notification.update({ is_read: true });
  res.json({ success: true, message: "Marked as read", data: notification });
};

export const markAllRead = async (req, res) => {
  await Notification.update({ is_read: true }, { where: { user_id: req.user.id, is_read: false } });
  res.json({ success: true, message: "All notifications marked as read" });
};
