import api from "./api";

export const menuService = {
  getSidebar: async () => {
    const response = await api.get("/sidebar");
    return response.data;
  },
  // Get all menus
  getAll: async () => {
    const response = await api.get("/menus");
    return response.data;
  },

  // Get menu by ID
  getById: async (id) => {
    const response = await api.get(`/menus/${id}`);
    return response.data;
  },

  // Create menu
  create: async (data) => {
    const response = await api.post("/menus", data);
    return response.data;
  },

  // Update menu
  update: async (id, data) => {
    const response = await api.put(`/menus/${id}`, data);
    return response.data;
  },

  // Delete menu
  delete: async (id) => {
    const response = await api.delete(`/menus/${id}`);
    return response.data;
  }
};