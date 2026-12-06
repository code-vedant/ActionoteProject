import axios from "axios";

const api = axios.create({
  withCredentials: true,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  // The app now authenticates with HttpOnly cookies. Preserve a real Bearer
  // token only for backwards-compatible callers; never send "Bearer null".
  const authorization = config.headers?.Authorization || config.headers?.authorization;
  if (
    typeof authorization === "string" &&
    /^Bearer\s+(null|undefined)?$/i.test(authorization.trim())
  ) {
    delete config.headers.Authorization;
    delete config.headers.authorization;
  }
  return config;
});

let refreshRequest;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url || "";
    const isAuthEndpoint =
      requestUrl.includes("/user/login") ||
      requestUrl.includes("/user/register") ||
      requestUrl.includes("/user/google-login") ||
      requestUrl.includes("/user/refresh-token");

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthEndpoint
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Share one refresh request when several API calls expire together.
      if (!refreshRequest) {
        const refreshUrl = `${import.meta.env.VITE_BASE_URL}/user/refresh-token`;
        refreshRequest = api.post(refreshUrl, {}).finally(() => {
          refreshRequest = null;
        });
      }

      await refreshRequest;
      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

export default api;
