import api from "./api.js";

const URL = `${import.meta.env.VITE_BASE_URL}/pomodoro`;

const PomodoService = {
  async createPomodoSession(data) {
    try {
      const response = await api.post(`${URL}/`, data);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || error.message || "Unable to save Pomodoro session"
      );
    }
  },
};

export { PomodoService };
