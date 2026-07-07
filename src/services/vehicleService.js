import api from "@/axios/axiosInstance";

export const getVehicles = () =>
  api.get("/vehicles/all");

export const approveVehicle = (
  vehicleId
) =>
  api.put(
    `/vehicles/approve/${vehicleId}`
  );

export const rejectVehicle = (
  vehicleId
) =>
  api.put(
    `/vehicles/reject/${vehicleId}`
  );

export const getMyVehicle = () =>
  api.get("/vehicles/my-vehicle");

export const updateVehicle =
(payload) =>
  api.put(
    "/vehicles/update",
    payload
  );

export const addVehicle =
(payload) =>
  api.post(
    "/vehicles/add",
    payload
  );

export const getVehicleCategories = () =>
  api.get("/vehicles/category");