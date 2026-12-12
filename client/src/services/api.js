import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise = null;

const isAuthRequest = (url = "") =>
  url.includes("/auth/login") ||
  url.includes("/auth/refresh") ||
  url.includes("/auth/logout");

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config || {};
    const url = original.url || "";

    if (
      error.response?.status !== 401 ||
      original._retry ||
      isAuthRequest(url)
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = api.post("/auth/refresh").finally(() => {
          refreshPromise = null;
        });
      }

      const refreshResponse = await refreshPromise;
      const accessToken = refreshResponse.data?.accessToken;

      if (!accessToken) {
        throw new Error("Missing access token");
      }

      api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
      original.headers = original.headers || {};
      original.headers.Authorization = `Bearer ${accessToken}`;

      window.dispatchEvent(
        new CustomEvent("gvs:token-refreshed", { detail: accessToken })
      );

      return api(original);
    } catch (refreshError) {
      delete api.defaults.headers.common.Authorization;
      window.dispatchEvent(new CustomEvent("gvs:session-expired"));
      return Promise.reject(refreshError);
    }
  }
);

export default api;
