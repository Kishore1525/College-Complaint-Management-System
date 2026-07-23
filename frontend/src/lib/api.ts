import axios from "axios";

// Backend Base URL
const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: false,
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const access = localStorage.getItem("access");
  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

// Auto refresh token when access token expires
let isRefreshing = false;
let failedRequests: any[] = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;

    // If unauthorized (token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (!isRefreshing) {
        isRefreshing = true;

        try {
          const refresh = localStorage.getItem("refresh");

          const res = await axios.post("http://localhost:5000/api/auth/refresh", {
            refresh,
          });

          const newAccess = res.data.access;

          localStorage.setItem("access", newAccess);

          // Retry queued requests
          failedRequests.forEach((req) => req.resolve(newAccess));
          failedRequests = [];

          isRefreshing = false;

          return api(originalRequest);
        } catch (err) {
          isRefreshing = false;
          failedRequests.forEach((req) => req.reject(err));
          failedRequests = [];
          return Promise.reject(error);
        }
      }

      // Queue failed requests
      return new Promise((resolve, reject) => {
        failedRequests.push({
          resolve: (token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          },
          reject: (err: any) => reject(err),
        });
      });
    }

    return Promise.reject(error);
  }
);

export default api;
