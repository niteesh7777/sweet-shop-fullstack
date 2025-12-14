import axios from "axios";

const API_BASE_URL =
  (import.meta as any).env.VITE_API_URL || "http://localhost:4000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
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

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: { email: string; password: string; role?: string }) =>
    api.post("/auth/register", data),
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
};

// Sweets API
export const sweetsAPI = {
  getAll: () => api.get("/sweets"),
  search: (params: {
    name?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
  }) => api.get("/sweets/search", { params }),
  create: (data: {
    name: string;
    category: string;
    price: number;
    quantity: number;
  }) => api.post("/sweets", data),
  update: (
    id: string,
    data: {
      name?: string;
      category?: string;
      price?: number;
      quantity?: number;
    }
  ) => api.put(`/sweets/${id}`, data),
  delete: (id: string) => api.delete(`/sweets/${id}`),
  purchase: (id: string, quantity: number) =>
    api.post(`/sweets/${id}/purchase`, { quantity }),
  restock: (id: string, quantity: number) =>
    api.post(`/sweets/${id}/restock`, { quantity }),
};

export default api;
