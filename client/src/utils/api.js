import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
  },

  getMe: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },
  updateMe: async (payload) => {
    const response = await api.put("/auth/me", payload);
    return response.data;
  },
};

// Clothing API calls
export const clothesAPI = {
  getClothes: async (params = {}) => {
    const response = await api.get("/clothes", { params });
    return response.data;
  },

  createClothing: async (formData) => {
    const response = await api.post("/clothes", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  getClothing: async (id) => {
    const response = await api.get(`/clothes/${id}`);
    return response.data;
  },

  updateClothing: async (id, updates) => {
    const response = await api.patch(`/clothes/${id}`, updates);
    return response.data;
  },

  // Support multipart/form-data updates (for files)
  updateClothingMultipart: async (id, formData) => {
    const response = await api.patch(`/clothes/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  deleteClothing: async (id) => {
    const response = await api.delete(`/clothes/${id}`);
    return response.data;
  },

  logWear: async (id, wearData) => {
    const response = await api.post(`/clothes/${id}/wear`, wearData);
    return response.data;
  },

  markLaundryStatus: async (id, status) => {
    const response = await api.post(`/clothes/${id}/mark-laundry`, { status });
    return response.data;
  },

  getStats: async () => {
    const response = await api.get("/clothes/stats");
    return response.data;
  },
};

export default api;
