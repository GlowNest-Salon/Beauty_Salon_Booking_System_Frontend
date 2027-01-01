import api from "./api";

export const appointmentService = {

    // ADMIN & RECEPTIONIST

    // Get appointment list
    getAppointments: (params = {}) => {
        return api.get("/appointments", { params });
    },

    // Get appointment summary statistics
    getSummary: () => {
        return api.get("/appointments/summary");
    },

    // Get appointment details
    getAppointmentById: (id) => {
        return api.get(`/appointments/${id}`);
    },

    // Get archived appointments
    getArchivedAppointments: (params = {}) => {
        return api.get("/appointments/archived", { params });
    },

    // Get appointment services
    getAppointmentService: (id) => {
        return api.get(`/appointment/${id}/services`);
    },

    // Get appointment status histories
    getAppointmentStatusHistories: (id) => {
        return api.get(`/appointment/${id}/status-histories`);
    },

    // Update appointment
    updateAppointment: (id, data) => {
        return api.patch(`/appointments/${id}`, data);
    },

    // start appointment
    startAppointment: (id) => {
        return api.patch(`/appointments/${id}/start`);
    },

    // cancel appointment
    cancelAppointment: (id, reason) => {
        return api.patch(`/appointments/${id}/cancel`, {
            reason,
        });
    },

    // complete appointment
    completeAppointment: (id) => {
        return api.patch(`/appointments/${id}/complete`);
    },

    // no show appointment
    markAppointmentNoShow: (id, reason) => {
        return api.patch(`/appointments/${id}/no-show`, {
            reason,
        });
    },

    // Archive appointment
    deleteAppointment: (id) => {
        return api.delete(`/appointments/${id}`);
    },

    // Restore archived appointment
    restoreAppointment: (id) => {
        return api.patch(`/appointments/${id}/restore`);
    },

    // Lookup appointment by QR Code or Appointment Code
    lookupCheckIn: (data) => {
        return api.post("/appointments/check-in/lookup", data);
    },

    // Confirm customer check-in
    checkInAppointment: (id, data = {}) => {
        return api.patch(`/appointments/${id}/check-in`, data);
    },

    // ===================================
    // CUSTOMER

    // Book appointment
    bookAppointment: (data) => {
        return api.post("/appointments", data);
    },

    // Get customer's appointments
    getMyAppointments: (params = {}) => {
        return api.get("/my-appointments", { params });
    },

    // Get customer's appointment summary
    getMySummary: () => {
        return api.get("/my-appointments/summary");
    },

    // Get customer's appointment details
    getMyAppointmentById: (id) => {
        return api.get(`/my-appointments/${id}`);
    },

    // Update appointment notes
    updateMyNotes: (id, data) => {
        return api.patch(`/my-appointments/${id}/notes`, data);
    },

    // =====================================
    // STYLIST

    // Get assigned appointments
    getAssignedAppointments: (params = {}) => {
        return api.get("/assigned-appointments", { params });
    },

    // Get assigned appointment details
    getAssignedAppointmentById: (id) => {
        return api.get(`/assigned-appointments/${id}`);
    },

};

export default appointmentService;