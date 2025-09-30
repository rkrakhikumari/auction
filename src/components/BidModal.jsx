import { useState, useEffect } from "react";
import api from "../utils/api";

const backendUrl = "http://localhost:8000";

export default function BidModal({ product, onClose, onBidPlaced }) {
  const [bidAmount, setBidAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [minimumBid, setMinimumBid] = useState(0);
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const minBid = product.current_bid ? product.current_bid + 50 : product.starting_bid;
    setMinimumBid(minBid);
    setBidAmount(minBid);

    const calculateTimeLeft = () => {
      const auctionEnd = new Date(product.created_at);
      auctionEnd.setDate(auctionEnd.getDate() + product.auction_duration);
      const now = new Date();
      const timeDiff = auctionEnd - now;

      if (timeDiff <= 0) {
        setTimeLeft("Auction ended");
      } else {
        const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeft(`${days}d ${hours}h ${minutes}m left`);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 60000); 

    return () => clearInterval(timer);
  }, [product]);

  const quickOptions = [
    minimumBid,
    minimumBid + 100,
    minimumBid + 300,
    minimumBid + 500,
  ];

  const handlePlaceBid = async () => {
    if (bidAmount < minimumBid) {
      alert(`Minimum bid is $${minimumBid}`);
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await api.post("/bids/", {
        product_id: product.id,
        amount: bidAmount
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      alert("Bid placed successfully!");
      onBidPlaced && onBidPlaced(response.data);
      onClose();
    } catch (error) {
      console.error("Failed to place bid:", error);
      if (error.response?.data?.detail) {
        alert(`Error: ${error.response.data.detail}`);
      } else {
        alert("Failed to place bid. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/20 backdrop-blur-sm flex justify-center items-center z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative bg-white w-[90%] md:w-[500px] p-6 rounded-2xl shadow-lg max-h-[95vh]">
        {/* Close Button */}
<button
  onClick={onClose}
              className="absolute -top-8 right-0 flex items-center justify-center text-gray-600 hover:text-white transition-transform duration-300 hover:rotate-90"
  disabled={loading}
>
  ✕
</button>


        {/* Title */}
        <h2 className="text-xl font-bold flex items-center">
          <span className="text-2xl"></span>
          Place Your Bid
        </h2>
        <p className="text-gray-500 text-sm mb-4">
          You're bidding on this luxury item
        </p>

        {/* Time Left */}
        <div className="mb-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
          <div className="flex items-center gap-2">
            <span className="text-yellow-600">Timer : </span>
            <span className="text-sm font-semibold text-yellow-800">{timeLeft}</span>
          </div>
        </div>

        {/* Product Info */}
        <div className="flex gap-3 items-center mb-4">
          {product.images && product.images.length > 0 ? (
            <img
              src={`${backendUrl}${product.images[0].url}`}
              alt={product.name}
              className="w-20 h-20 object-cover rounded-lg"
            />
          ) : (
            <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
              <span className="text-gray-500 text-xs">No image</span>
            </div>
          )}
          <div className="flex-1">
            <h3 className="font-semibold">{product.name}</h3>
            <p className="text-gray-500">{product.brand}</p>
            <span className="inline-block bg-gray-100 px-2 py-1 rounded text-xs font-semibold text-gray-700">
              {product.condition}
            </span>
          </div>
        </div>

        {/* Current & Minimum Bid */}
        <div className="flex justify-between mb-5">
          <div className="flex-1 text-center bg-green-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600">Current Bid</p>
            <p className="text-green-600 font-bold text-xl">
              ${product.current_bid ? product.current_bid.toLocaleString() : product.starting_bid.toLocaleString()}
            </p>
          </div>
          <div className="flex-1 text-center bg-blue-50 p-3 rounded-lg ml-3">
            <p className="text-sm text-gray-600">Minimum Bid</p>
            <p className="text-blue-600 font-bold text-xl">
              ${minimumBid.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Bid Input */}
        <div className="mb-4">
  <label className="block text-sm font-medium text-gray-700 mb-1">
    Your Bid Amount
  </label>

  <div className="relative rounded-md shadow-sm">
    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
      <span className="text-gray-500 sm:text-sm">$</span>
    </div>
    <input
      type="number"
      value={bidAmount}
      min={minimumBid}
      step="10"
      onChange={(e) => setBidAmount(Number(e.target.value))}
      disabled={loading}
      className={`
        block w-full pl-7 pr-4 py-2 text-sm border rounded-md 
        ${bidAmount < minimumBid ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-200'} 
        focus:outline-none focus:ring-2 transition
        disabled:bg-gray-100 disabled:cursor-not-allowed
      `}
      placeholder={`Minimum: $${minimumBid}`}
    />
  </div>

  {bidAmount < minimumBid && (
    <p className="text-sm text-red-600 mt-1">
      Bid must be at least ${minimumBid.toLocaleString()}
    </p>
  )}
</div>


        {/* Quick Bid Options */}
        <div className="mb-4">
          <p className="text-sm font-semibold text-gray-700 mb-2">Quick Bid Options</p>
          <div className="grid grid-cols-2 gap-3">
            {quickOptions.map((amount, i) => (
              <button
                key={i}
                className="border border-gray-300 rounded-lg py-2 font-semibold hover:bg-gray-100 transition-colors disabled:opacity-50"
                onClick={() => setBidAmount(amount)}
                disabled={loading}
              >
                ${amount.toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 transition-colors"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handlePlaceBid}
            className="px-6 py-2 rounded-lg bg-black text-white hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading || bidAmount < minimumBid}
          >
            {loading ? "Placing Bid..." : "Place Bid"}
          </button>
        </div>
      </div>
    </div>
  );
}