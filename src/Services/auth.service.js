import api from "./api.js";

const URL = `${import.meta.env.VITE_BASE_URL}/user`;

const AuthService = {
  signup: async (data) => {
    const response = await api.post(`${URL}/register`, data);
    return response.data;
  },

  login: async ({ email, password }) => {
    const response = await api.post(`${URL}/login`, { email, password });
    return response.data;
  },

  googleLogin: async (data) => {
    const response = await api.post(`${URL}/google-login`, data);
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get(`${URL}/current-user`);
    return response.data?.data;
  },

  logout: async () => {
    const response = await api.post(`${URL}/logout`, {});
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.patch(`${URL}/update-account`, data);
    return response.data;
  },

  changePassword: async (data) => {
    const response = await api.post(`${URL}/change-password`, data);
    return response.data;
  },

  updateAvatar: async (data) => {
    const response = await api.patch(`${URL}/avatar`, data);
    return response.data;
  },
};

export default AuthService;
