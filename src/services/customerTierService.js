import api from "./api";

export const customerTierService = {
  getAll: async () => {
    const response = await api.get("/customer-tiers");
    return response.data;
  },
  create: async (data) => {
    const response = await api.post("/customer-tiers", data);
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/customer-tiers/${id}`);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/customer-tiers/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/customer-tiers/${id}`);
    return response.data;
  },
};
