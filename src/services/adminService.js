import api from "@/axios/axiosInstance";

export const getAllUsers = () =>
  api.get("/admin/users");

export const blockUser = (userId) =>
  api.put(`/admin/block-user/${userId}`);

export const activateUser = (userId) =>
  api.put(`/admin/activate-user/${userId}`);

export const getAllDrivers = () =>
  api.get("/dashboard/drivers");

export const approveDriver = (driverId) =>
  api.put(`/drivers/approve/${driverId}`);

export const rejectDriver = (
  driverId,
  reason
) =>
  api.put(
    `/drivers/reject/${driverId}`,
    { reason }
  );

  export const getDriverDetails =
  (driverId) =>
    api.get(
      `/dashboard/driver/${driverId}`
    );