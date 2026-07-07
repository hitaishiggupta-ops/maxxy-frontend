// src/services/notificationService.js

import api from "@/axios/axiosInstance";

export const getNotifications = () =>
  api.get("/notifications");

export const markNotificationRead = (id) =>
  api.put(`/notifications/read/${id}`);

export const deleteNotification = (id) =>
  api.delete(`/notifications/delete/${id}`);