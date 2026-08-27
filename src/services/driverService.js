import api from "@/axios/axiosInstance";

export const getPendingDrivers =
  () => api.get("/drivers/pending");

export const approveDriver =
  (driverId) =>
    api.put(
      `/drivers/approve/${driverId}`
    );

export const rejectDriver =
  (driverId, reason) =>
    api.put(
      `/drivers/reject/${driverId}`,
      {
        reason,
      }
    );

export const getAvailableDrivers =
  () => api.get("/drivers/available");

export const getDriverEarnings = async () => {
  return await api.get("/drivers/earnings");
};

export const updateAvailability =
  (data) => api.put("/drivers/availability", data);
