import api from "@/axios/axiosInstance";

export const getDashboardStats = () =>
  api.get("/dashboard/stats");

export const getRevenueAnalytics = () =>
  api.get("/dashboard/revenue");

export const getAllDrivers = () =>
  api.get("/dashboard/drivers");

export const getAllRides = () =>
  api.get("/dashboard/all-rides");

export const cancelRideByAdmin = (
  rideId
) =>
  api.put(
    `/dashboard/cancel-ride/${rideId}`
  );

export const getRideAnalytics = () =>
  api.get("/dashboard/rides");

export const getDriverAnalytics = () =>
  api.get("/dashboard/driver-analytics");

export const getCustomerDashboardStats =
  () =>
    api.get(
      "/dashboard/customer-stats"
    );

export const getDriverDashboardStats =
() =>
  api.get(
    "/dashboard/driver"
  );    