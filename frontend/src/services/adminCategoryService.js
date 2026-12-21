import api from "./api";
import multipartApi from "./multipartApi";

const adminCategoryService = {

  // Get all categories
  getAll: async () => {
    return await api.get("/admin/categories");
  },

  // Create category with image
  create: async (formData) => {
    return await multipartApi.post(
      "/admin/categories",
      formData
    );
  },

  // Update category with optional image
  update: async (id, formData) => {
    return await multipartApi.put(
      `/admin/categories/${id}`,
      formData
    );
  },

  // Delete category
  delete: async (id) => {
    return await api.delete(`/admin/categories/${id}`);
  }
};

export default adminCategoryService;