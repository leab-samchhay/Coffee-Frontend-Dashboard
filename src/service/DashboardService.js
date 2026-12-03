import api from "./api";


export const dashboardService = {
    getDashboardData: async (params = {}) => {
        const response = await api.get("/dashboard", { params });
        return response.data;
    },
};