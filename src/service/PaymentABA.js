import api from "./api";

const PaymentABA = {
    createPayment: async (payload) => {
        try {
            const response = await api.post("/aba/create-payment", payload);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },
};

export default PaymentABA;