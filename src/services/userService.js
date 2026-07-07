import api from "@/axios/axiosInstance";

export const getProfile = () =>
  api.get("/auth/profile");

export const updateProfile = (data) =>
  api.put("/auth/profile", data);

export const changePassword = (data) =>
  api.put("/auth/change-password", data);

export const getLoginHistory = () =>
  api.get("/auth/login-history");

export const uploadProfileImage = (
  formData
) =>
  api.post(
    "/auth/upload-image",
    formData,
    {
      headers: {
        "Content-Type":
          "multipart/form-data",
      },
    }
  );

  export const logoutUser = () =>
  api.post("/auth/logout");