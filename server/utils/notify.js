import { Notification } from "../models/index.js";

// Persists a notification row. The frontend polls GET /notifications
// to pick these up — no realtime push.
export async function notify(userId, message, type) {
  return Notification.create({
    user_id: userId,
    message,
    type,
    is_read: false,
  });
}
