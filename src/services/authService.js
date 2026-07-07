import api from "@/axios/axiosInstance";

export const login = (data) =>
  api.post("/auth/login", data);

export const register = (data) =>
  api.post("/auth/register", data);

export const sendOtp = (data) =>
  api.post("/auth/send-otp", data);

export const loginOtp = (data) =>
api.post("/auth/login-otp", data);

export const logout = () =>
  api.post("/auth/logout");

export const loginUser = (data) => {
  return api.post("/auth/login", data);
};

export const registerUser = (data) =>
  api.post("/auth/register", data);

export const loginWithOtp = (data) =>
  api.post("/auth/login-otp", data);