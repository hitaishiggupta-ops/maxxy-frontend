import api from "@/axios/axiosInstance";

export const getWebsiteStats =
() =>
  api.get(
    "/website/stats"
  );

export const getFaqs =
() =>
  api.get(
    "/faq"
  );

export const sendContact =
(payload) =>
  api.post(
    "/contact",
    payload
  );