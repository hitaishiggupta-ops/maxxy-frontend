import api from "@/axios/axiosInstance";

export const getCoupons = () =>
  api.get("/coupons/all");

export const createCoupon = (data) =>
  api.post("/coupons/create", data);