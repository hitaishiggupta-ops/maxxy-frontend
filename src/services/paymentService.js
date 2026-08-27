import api from "@/axios/axiosInstance";

export const createPayment = (data) =>
  api.post("/payments/create", data);

export const getPaymentHistory = () =>
  api.get("/payments/history");

export const rechargeWallet = (data) =>
  api.post(
    "/payments/wallet/recharge",
    data
  );

export const getWalletHistory = () =>
  api.get(
    "/payments/wallet/history"
  );

export const getDriverEarnings = () => {
  return api.get(
    "/drivers/earnings"
  );
};  

export const getAllPayments = () =>
  api.get("/payments/all");

export const getWalletBalance = () =>
    api.get("/payments/wallet/balance");
