import { useState, useEffect } from "react";
import api from "../utils/api";
import { Trophy, Tag, Clock, DollarSign } from "lucide-react";

const backendUrl = "http://localhost:8000";

export default function SellerBids() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSellerProductsWithBids();
  }, []);

  const fetchSellerProductsWithBids = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await api.get("/bids/seller/products", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setProducts(response.data);
    } catch (error) {
      console.error("Failed to fetch products with bids:", error);
      alert("Failed to load products with bids");
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptBid = async (bidId) => {
    if (
      !window.confirm(
        "Are you sure you want to accept this bid? This will end the auction and reject all other bids."
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await api.post(
        `/bids/${bidId}/accept`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Bid accepted successfully! The buyer will be notified.");
      fetchSellerProductsWithBids();
    } catch (error) {
      console.error("Failed to accept bid:", error);
      alert("Failed to accept bid. Please try again.");
    }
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
    const hours = Math.floor(
      (timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );

    if (days > 0) {
      return `${days}d ${hours}h left`;
    }
    return `${hours}h left`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="text-lg text-gray-600 animate-pulse">Loading bids...</span>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h2 className="text-4xl font-bold text-gray-800 mb-8 text-center">
        Manage Your Product Bids
      </h2>

      {products.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-xl text-gray-500">No products with bids yet</h3>
        </div>
      ) : (
        <div className="space-y-10">
          {products.map((item) => (
            <div
              key={item.product.id}
              className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden transition-shadow hover:shadow-2xl"
            >
              {/* Product Header */}
              <div className="p-6 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
                <div className="flex items-start md:items-center flex-col md:flex-row gap-6">
                  {item.product.images && item.product.images.length > 0 ? (
                    <img
                      src={`${backendUrl}${item.product.images[0].url}`}
                      alt={item.product.name}
                      className="w-24 h-24 object-contain rounded-lg border"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-gray-200 rounded-lg flex items-center justify-center">
                      <span className="text-gray-500 text-xs">No image</span>
                    </div>
                  )}

                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-800">
                      {item.product.brand}
                    </h3>
                    <p className="text-gray-600">{item.product.name}</p>
                    <div className="flex flex-wrap gap-3 mt-2 text-sm">
                      <span className="bg-gray-100 px-3 py-1 rounded-full text-gray-700">
                        {item.product.condition}
                      </span>
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold flex items-center gap-1">
                        <DollarSign size={14} />
                        Starting: ${item.product.starting_bid}
                      </span>
                      {item.highest_bid && (
                        <span className="bg-blue-100 text-black px-3 py-1 rounded-full font-semibold flex items-center gap-1">
                          <Trophy size={14} />
                          Highest: ${item.highest_bid.amount}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right md:pr-4">
                    <p className="text-sm text-gray-500 mb-1">Total Bids</p>
                    <p className="text-3xl font-extrabold text-blue-600">
                      {item.total_bids}
                    </p>
                    <p className="text-sm text-yellow-600 font-medium mt-1 flex items-center gap-1">
                      <Clock size={14} />
                      {formatTimeLeft(item.product)}
                    </p>
                    <span
                      className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold ${
                        item.product.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {item.product.is_active ? "Active" : "Sold"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bids List */}
              {item.bids && item.bids.length > 0 ? (
                <div className="p-6 bg-gray-50">
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                    {item.bids.map((bid, index) => (
                      <div
                        key={bid.id}
                        className={`flex items-center justify-between p-4 rounded-lg border transition-all ${
                          index === 0
                            ? "bg-blue-100 border-blue-300"
                            : "bg-white border-gray-200"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          {index === 0 && (
                            <span className="bg-black text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                              <Trophy size={12} />
                              HIGHEST
                            </span>
                          )}
                          <div>
                            <p className="font-semibold text-lg text-gray-800">
                              ${bid.amount.toLocaleString()}
                            </p>
                            <p className="text-sm text-gray-500">
                              by {bid.user?.email || "Anonymous"} •{" "}
                              {new Date(bid.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              bid.status === "active"
                                ? "bg-green-100 text-green-800"
                                : bid.status === "accepted"
                                ? "bg-blue-100 text-blue-800"
                                : bid.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {bid.status.toUpperCase()}
                          </span>

                          {bid.status === "active" && item.product.is_active && (
                            <button
                              onClick={() => handleAcceptBid(bid.id)}
                              className="bg-green-600 text-white px-4 py-1.5 rounded-md text-sm font-semibold hover:bg-green-700 transition"
                            >
                              Accept
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center">
                  <p className="text-gray-500">No bids yet</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
