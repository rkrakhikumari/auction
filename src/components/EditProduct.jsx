import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../utils/api";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
  });
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/products/${id}`);
      setForm(res.data);
      setExistingImages(res.data.images || []); // make sure backend includes `images`
    } catch (err) {
      console.error("Failed to fetch product", err);
      alert("Product not found");
      navigate("/dashboard");
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleNewImageChange = (e) => {
    setNewImages([...e.target.files]);
  };

  const handleDeleteImage = async (imageId) => {
    if (!window.confirm("Delete this image?")) return;
    try {
      await api.delete(`/products/images/${imageId}`);
      setExistingImages(existingImages.filter((img) => img.id !== imageId));
    } catch (err) {
      console.error("Failed to delete image", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // 1. Update product data
      await api.put(`/products/${id}`, form);

      // 2. Upload new images
      if (newImages.length > 0) {
        const formData = new FormData();
        newImages.forEach((img) => formData.append("files", img));

        await api.post(`/products/${id}/images`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      }

      alert("Product updated successfully!");
      navigate("/dashboard");
    } catch (err) {
      console.error("Update failed", err);
      alert("Failed to update product");
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">Edit Product</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Product name"
          className="w-full border px-4 py-2 rounded"
        />
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          className="w-full border px-4 py-2 rounded"
        />
        <input
          name="price"
          type="number"
          value={form.price}
          onChange={handleChange}
          placeholder="Price"
          className="w-full border px-4 py-2 rounded"
        />
        <input
          name="category"
          value={form.category}
          onChange={handleChange}
          placeholder="Category"
          className="w-full border px-4 py-2 rounded"
        />

        {/* EXISTING IMAGES */}
        {existingImages.length > 0 && (
          <div>
            <p className="font-semibold mb-2">Existing Images:</p>
            <div className="grid grid-cols-3 gap-4">
              {existingImages.map((img) => (
                <div key={img.id} className="relative group">
                  <img
                    src={img.url}
                    alt="Product"
                    className="w-full h-32 object-cover rounded"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteImage(img.id)}
                    className="absolute top-1 right-1 bg-red-500 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NEW IMAGES */}
        <input
          type="file"
          multiple
          onChange={handleNewImageChange}
          className="w-full"
        />

        <button type="submit" className="bg-black text-white px-4 py-2 rounded">
          Save Changes
        </button>
      </form>
    </div>
  );
}
