import api from "@/axios/axiosInstance";

export const getCoupons = () =>
  api.get("/coupons");

export const createCoupon = (data) =>
  api.post("/coupons/create", data);

export const applyCoupon = (data) =>
  api.post("/coupons/apply", data);

export const getAvailableCoupons = () =>
  api.get("/coupons");