export const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

export const apiFetch = (path, options = {}) => {
  const apiAuth = localStorage.getItem("apiAuth");

  const headers = new Headers(options.headers || {});

  if (apiAuth) {
    headers.set("Authorization", `Basic ${apiAuth}`);
  }

  return fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });
};