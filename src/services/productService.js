import api from "../api";

export const addProduct = (data) => api.post("/products", data);
export const getProducts = (params) => api.get("/products", { params }); 
export const getProductById = (id) => api.get(`/products/${id}`);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
export const uploadProductImages = (id, formData) =>
  api.post(`/products/${id}/images`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
