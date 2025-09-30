import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/api"; 

export default function RegisterForm() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    accountType: "buyer",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
    await api.post("/auth/register", formData);  
    alert("Registered successful! Please login.");
    navigate("/login");
  } catch (err) {
    console.error(err);
    alert(err.response?.data?.detail || "Registration failed");
  }

  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white shadow-md rounded-2xl w-full max-w-md p-8">
        {/* Logo */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 flex items-center justify-center rounded-full bg-black text-white"></div>
          <h1 className="text-2xl font-semibold mt-2">LuxuryAuction</h1>
          <p className="text-gray-500 text-sm">Create your account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
  type="text"
  name="name"
  value={formData.name}
  onChange={handleChange}
  placeholder="Enter your full name"
  className="w-full px-4 py-2 border rounded-lg"
/>

<input
  type="text"
  name="phone"
  value={formData.phone}
  onChange={handleChange}
  placeholder="Enter phone number (optional)"
  className="w-full px-4 py-2 border rounded-lg"
/>

          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            className="w-full px-4 py-2 border rounded-lg"
          />

          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
            className="w-full px-4 py-2 border rounded-lg"
          />

          <select
  name="role"
  value={formData.role}
  onChange={handleChange}
  className="w-full px-4 py-2 border rounded-lg"
>
  <option value="buyer">Buyer</option>
  <option value="seller">Seller</option>
</select>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-2 rounded-lg"
          >
            {loading ? "Creating..." : "Create account"}
          </button>

          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{" "}
            <Link to="/login" className="text-black font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
