import api from "./api";

const adminService = {

    // getAllUsers: async () => {
    //     const response = await api.get("/admin/users");

    //     return response.data;
    // },

    getUserStats: () => api.get("/admin/user-stats"),

    exportUsers: (params) =>
        api.get("/admin/users/export", {
            params,
            responseType: "blob"
        }),

    getAllUsers: (params = {}) =>
        api.get("/admin/users", { params }),


    updateUser: async (userId, userData) => {
        const response = await api.put(
            `/admin/users/${userId}`,
            userData
        );

        return response.data;
    },

    deleteUser: async (userId) => {
        const response = await api.delete(
            `/admin/users/${userId}`
        );

        return response.data;
    }
};

export default adminService;