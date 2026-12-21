import api from "./api";

const authService = {
    register: async (userData) => {
        const response = await api.post("/auth/register", userData);
        return response.data;
    },

    login: async (credentials) => {
        const response = await api.post("/auth/login", credentials);
        return response.data;
    },

    getCurrentUser: async () => {
        const response = await api.get("/auth/me");

        // Supports either UserResponse or ApiResponse<UserResponse>
        return response.data.data ?? response.data;
    },


};

export const forgotPasswordService = {

    sendOtp: async (email) => {
        const response = await api.post("/auth/forgot-password", {
            email
        });
        return response.data;
    },

    verifyOtp: async (email, otp) => {
        const response = await api.post("/auth/verify-reset-otp", {
            email,
            otp
        });
        return response.data;
    },

    resendOtp: async (email) => {
        const response = await api.post("/auth/resend-reset-otp", {
            email
        });
        return response.data;
    },

    resetPassword: async (email, resetToken, newPassword) => {
        const response = await api.post("/auth/reset-password", {
            email,
            resetToken,
            newPassword
        });
        return response.data;
    }

};


export default authService;


