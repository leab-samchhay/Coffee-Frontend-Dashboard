import api from "./api";

export const DashboardAllViewService = {
    getDashboardAllView: async (year = null) => {
        try {
            const params = year ? { year } : {};
            const response = await api.get("/dashboard-all", { params });
            return response.data;
        } catch (error) {
            console.error("Failed to fetch dashboard view:", error);
            throw error;
        }
    },
};
