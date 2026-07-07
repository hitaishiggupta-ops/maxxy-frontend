import api from "@/axios/axiosInstance";

export const createRide = (data) =>
  api.post("/rides/create", data);

export const getMyRides = () =>
  api.get("/rides/my-rides");

export const getAssignedRides = () =>
  api.get("/rides/assigned");

export const acceptRide = (rideId) =>
  api.put(`/rides/accept/${rideId}`);

export const startRide = (rideId) =>
  api.put(`/rides/start/${rideId}`);

export const completeRide = (rideId) =>
  api.put(`/rides/complete/${rideId}`);

export const cancelRide = (rideId) =>
  api.put(`/rides/cancel/${rideId}`);

export const verifyRideOTP = (
  rideId,
  otp
) =>
  api.post(
    `/rides/verify-otp/${rideId}`,
    { otp }
  );

  export const calculateFare =
  (data) =>
    api.post(
      "/rides/calculate-fare",
      data
    );

export const getPendingRides = () =>
  api.get("/rides/pending-requests");

export const getDriverTrips =
() =>
  api.get(
    "/rides/driver-trips"
  );

  