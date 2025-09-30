import { useState, useEffect } from "react";
import api from "../utils/api";

const backendUrl = "http://localhost:8000";

export default function MyBids() {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyBids();
  }, []);

  const fetchMyBids = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await api.get("/bids/my", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setBids(response.data);
    } catch (error) {
      console.error("Failed to fetch my bids:", error);
      alert("Failed to load your bids");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBid = async (bidId) => {
    if (!window.confirm("Are you sure you want to cancel this bid?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await api.put(`/bids/${bidId}/cancel`, {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      alert("Bid cancelled successfully!");
      fetchMyBids(); // Refresh data
    } catch (error) {
      console.error("Failed to cancel bid:", error);
      alert("Failed to cancel bid. Please try again.");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'accepted':
        return 'bg-blue-100 text-blue-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      case 'expired':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) {
      return `${days}d ${hours}h left`;
    }
    return `${hours}h left`;
  };

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen">Loading your bids...</div>;
  }

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">My Bids</h2>
      
      {bids.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-xl text-gray-500 mb-4">No bids placed yet</h3>
          <p className="text-gray-400">Start bidding on luxury items to see them here.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {bids.map((bid) => (
            <div key={bid.id} className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="p-6">
                <div className="flex items-center gap-4">
                  {/* Product Image */}
                  {bid.product?.images && bid.product.images.length > 0 ? (
                    <img
                      src={`${backendUrl}${bid.product.images[0].url}`}
                      alt={bid.product.name}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-gray-200 rounded-lg flex items-center justify-center">
                      <span className="text-gray-500 text-xs">No image</span>
                    </div>
                  )}
                  
                  {/* Product Details */}
                  <div className="flex-1">
                    <div className="mb-2">
                      <h3 className="text-xl font-bold">{bid.product?.brand}</h3>
                      <p className="text-gray-600">{bid.product?.name}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-gray-100 px-2 py-1 rounded text-sm">
                        {bid.product?.condition}
                      </span>
                      <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-sm">
                        {bid.product?.category}
                      </span>
                    </div>
                    
                    {bid.product && (
                      <p className="text-sm text-yellow-600 font-semibold">
                        ⏰ {formatTimeLeft(bid.product)}
                      </p>
                    )}
                  </div>
                  
                  {/* Bid Details */}
                  <div className="text-right">
                    <div className="mb-3">
                      <p className="text-2xl font-bold text-blue-600">${bid.amount.toLocaleString()}</p>
                      <p className="text-sm text-gray-500">Your Bid</p>
                    </div>
                    
                    <div className="mb-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(bid.status)}`}>
                        {bid.status.toUpperCase()}
                      </span>
                    </div>
                    
                    <p className="text-xs text-gray-500">
                      Placed on {new Date(bid.created_at).toLocaleDateString()}
                    </p>
                    
                    {bid.updated_at && bid.updated_at !== bid.created_at && (
                      <p className="text-xs text-gray-500">
                        Updated {new Date(bid.updated_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
                
                {/* Current Auction Status */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex justify-between items-center">
                    <div className="flex gap-6">
                      <div>
                        <p className="text-sm text-gray-600">Starting Bid</p>
                        <p className="font-semibold">${bid.product?.starting_bid}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Current Highest</p>
                        <p className="font-semibold text-green-600">
                          ${bid.product?.current_bid || bid.product?.starting_bid}
                        </p>
                      </div>
                      {bid.amount === bid.product?.current_bid && bid.status === 'active' && (
                        <div className="flex items-center">
                          <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                            🏆 WINNING BID
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      {bid.status === 'active' && bid.product?.is_active && (
                        <button
                          onClick={() => handleCancelBid(bid.id)}
                          className="bg-red-600 text-white px-4 py-2 rounded text-sm font-semibold hover:bg-red-700 transition-colors"
                        >
                          Cancel Bid
                        </button>
                      )}
                      
                      {bid.status === 'accepted' && (
                        <button className="bg-green-600 text-white px-4 py-2 rounded text-sm font-semibold hover:bg-green-700 transition-colors">
                          Proceed to Payment
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}