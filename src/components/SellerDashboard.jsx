import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import getUserFromToken from "../utils/auth";
import ProductModal from "./ProductModal";
import SellerBids from "./SellerBids";
import Navbar from "./NavBar";

const backendUrl = "http://localhost:8000";

export default function SellerDashboard() {
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("products"); // "products" or "bids"
  const user = getUserFromToken();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== "UserRole.seller") {
      alert("Access denied");
      navigate("/login");
      return;
    }
    fetchSellerProducts();
  }, []);

  const fetchSellerProducts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await api.get(`/products/seller/${user.sub}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setProducts(res.data);
    } catch (err) {
      console.error("Failed to load products", err);
      if (err.response?.status === 403) {
        alert("Not authorized to view these products");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/products/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      fetchSellerProducts(); // Refresh the list
      alert("Product deleted successfully");
    } catch (err) {
      console.error("Delete failed", err);
      alert("Failed to delete product");
    }
  };

  const handleProductAdded = () => {
    setShowModal(false);
    fetchSellerProducts(); // Refresh the list
  };

  const formatTimeLeft = (product) => {
    const auctionEnd = new Date(product.created_at);
    auctionEnd.setDate(auctionEnd.getDate() + product.auction_duration);
    const now = new Date();
    const timeDiff = auctionEnd - now;

    if (timeDiff <= 0) {
      return "Auction ended";
    }

    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) {
      return `${days}d ${hours}h left`;
    }
    return `${hours}h left`;
  };

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }

  return (
<>
<Navbar/>
    <div className="p-6">
      {/* Header with Tabs */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Seller Dashboard</h2>
          <div className="flex gap-4 mt-4">
            <button
              onClick={() => setActiveTab("products")}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                activeTab === "products"
                  ? "bg-black text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Your Listings
            </button>
            <button
              onClick={() => setActiveTab("bids")}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                activeTab === "bids"
                  ? "bg-black text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Manage Bids
            </button>
          </div>
        </div>
        
        {activeTab === "products" && (
          <button
            onClick={() => setShowModal(true)}
            className="bg-black text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
          >
            + Add New Listing
          </button>
        )}
      </div>

      {/* Content based on active tab */}
      {activeTab === "products" ? (
        <>
          {products.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-xl text-gray-500 mb-4">No listings yet</h3>
              <button
                onClick={() => setShowModal(true)}
                className="bg-black text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
              >
                Create Your First Listing
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow"
                >
                  <div className="relative">
                    {product.images && product.images.length > 0 ? (
                      <img
                        src={`${backendUrl}${product.images[0].url}`}
                        alt={`${product.brand} ${product.name}`}
                        className="w-full h-48 object-contain"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-500">No image</span>
                      </div>
                    )}
                    <div className="absolute top-2 left-2 bg-black text-white px-2 py-1 rounded text-xs font-semibold">
                      {product.condition}
                    </div>
                    {!product.is_active && (
                      <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded text-xs font-bold">
                        SOLD
                      </div>
                    )}
                  </div>
                  
                  <div className="p-4">
                    <div className="mb-2">
                      <h3 className="font-bold text-lg text-gray-800 truncate">
                        {product.brand}
                      </h3>
                      <h4 className="text-sm text-gray-600 truncate">{product.name}</h4>
                    </div>
                    
                    <p className="text-xs text-gray-500 mb-2 capitalize">
                      {product.category}
                    </p>
                    
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {product.description?.length > 60
                        ? product.description.substring(0, 60) + "..."
                        : product.description}
                    </p>
                    
                    {/* Time Left */}
                    <div className="mb-3 p-2 bg-yellow-50 rounded border border-yellow-200">
                      <p className="text-xs text-yellow-800 font-semibold text-center">
                        ⏰ {formatTimeLeft(product)}
                      </p>
                    </div>
                    
                    {/* Bid Information */}
                    <div className="mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <div>
                          <p className="text-lg font-bold text-green-600">
                            ${product.starting_bid}
                          </p>
                          <p className="text-xs text-gray-500">Starting Bid</p>
                        </div>
                        {product.current_bid && (
                          <div className="text-right">
                            <p className="text-lg font-bold text-blue-600">
                              ${product.current_bid}
                            </p>
                            <p className="text-xs text-gray-500">Current Bid</p>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/edit/${product.id}`)}
                        className="flex-1 border border-gray-300  text-black py-2 px-3 rounded text-sm font-semibold  transition-colors hover:cursor-pointer"
                        disabled={!product.is_active}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="flex-1 bg-black text-white py-2 px-3 rounded text-sm font-semibold transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <SellerBids />
      )}

      {/* Product Modal */}
      {showModal && (
        <ProductModal
          onClose={() => setShowModal(false)}
          onProductAdded={handleProductAdded}
        />
      )}
    </div>
</>
  );
}