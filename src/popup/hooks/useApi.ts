import axios from "axios";

const API_BASE = "http://localhost:8000"; // Replace with real URL

const api = axios.create({
  baseURL: API_BASE,
});

// Mock chrome storage for development
const storage =
  typeof chrome !== "undefined" && chrome.storage
    ? chrome.storage.local
    : {
        get: (keys, cb) => {
          const res = {};
          keys.forEach(
            (k) =>
              (res[k] = localStorage.getItem(k)
                ? JSON.parse(localStorage.getItem(k))
                : null),
          );
          cb(res);
        },
      };

api.interceptors.request.use(async (config) => {
  return new Promise((resolve) => {
    storage.get(["access_token"], (data) => {
      if (data.access_token) {
        config.headers.Authorization = `Bearer ${data.access_token}`;
      }
      resolve(config);
    });
  });
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - maybe trigger a sign out or redirect to sign in
      if (typeof window !== "undefined") {
        // This is a bit hacky but works for a single-page popup
        window.dispatchEvent(new CustomEvent("unauthorized"));
      }
    }
    return Promise.reject(error);
  },
);

export default api;
