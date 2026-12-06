import api from "./api.js";

const URL = import.meta.env.VITE_BASE_URL + "/draw";

const DrawService = {
    // Method to save or update a drawing
    saveDrawing: async (data, accessToken) => {
        try {
            const response = await api.post(`${URL}/save`, data, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data;
        } catch (error) {
            throw new Error("Error saving drawing: " + error.message);
        }
    },
    //Method to update the drawing
    updateDrawing: async (data, accessToken) => {
        try {
            const response = await api.put(`${URL}/update`, data, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data;
        } catch (error) {
            throw new Error("Error updating drawing: " + error.message);
        }
    },
    // Method to retrieve a drawing by ID with comments
    getDrawingWithComments: async (id, accessToken) => {
        try {
            const response = await api.get(`${URL}/${id}/comments`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data;
        } catch (error) {
            throw new Error("Error retrieving drawing with comments: " + error.message);
        }
    },
    // Method to add a comment to a drawing
    // Method to retrieve a drawing by ID
    getDrawingById: async (id, accessToken) => {
        try {
            const response = await api.get(`${URL}/${id}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data;
        } catch (error) {
            throw new Error("Error retrieving drawing: " + error.message);
        }
    },
    // Method to delete a drawing by ID
    deleteDrawingById: async (id, accessToken) => {
        try {
            const response = await api.delete(`${URL}/${id}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data;
        } catch (error) {
            throw new Error("Error deleting drawing: " + error.message);
        }
    },
    // Method to retrieve all drawings for a user
    getDrawingsForUser: async (accessToken) => {
        try {
            const response = await api.get(`${URL}/user`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            return response.data;
        } catch (error) {
            throw new Error("Error retrieving drawings: " + error.message);
        }
    },
}

export default DrawService;