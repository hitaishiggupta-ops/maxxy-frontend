import api from "@/axios/axiosInstance";

export const getLocations =
  () =>
    api.get(
      "/location"
    );

export const searchLocation = async (query) => {
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${query}`
  );

  return response.json();
};