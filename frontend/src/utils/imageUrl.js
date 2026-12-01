
import api from "../services/api";

const API_ROOT = (api.defaults.baseURL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

export const getImageUrl = (imagePath) => {
  if (!imagePath || typeof imagePath !== "string") return "";

  if (/^(https?:|blob:|data:)/i.test(imagePath)) {
    return imagePath;
  }

  return `${API_ROOT}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};
