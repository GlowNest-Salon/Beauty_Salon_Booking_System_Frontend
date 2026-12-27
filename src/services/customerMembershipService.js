import api from "./api";

export const customerMembershipService = {
  getAll: async () => {
    const response = await api.get("/customer-memberships");
    return response.data;
  },
  create: async (data) => {
    const response = await api.post("/customer-memberships", data);
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/customer-memberships/${id}`);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/customer-memberships/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/customer-memberships/${id}`);
    return response.data;
  },
};
