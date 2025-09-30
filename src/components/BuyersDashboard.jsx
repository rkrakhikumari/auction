import React, { useEffect, useState } from "react";
import api from "../utils/api";
import Navbar from "./NavBar";
import banner1 from "../assets/banner1.jpg";
import banner2 from "../assets/banner2.webp";
import banner3 from "../assets/banner3.webp";
import banner4 from "../assets/banner4.webp";
import Slider from "react-slick";
import BidModal from "./BidModal";


const backendUrl = "http://localhost:8000";
const bannerImages = [banner1, banner2, banner3, banner4];

const BuyersDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [timers, setTimers] = useState({});
  const [bidProduct, setBidProduct] = useState(null); 



  const calculateTimeLeft = (createdAt, durationInDays) => {
  const endTime = new Date(createdAt);
  endTime.setDate(endTime.getDate() + durationInDays);
  const now = new Date();
  const diff = Math.max(0, Math.floor((endTime - now) / 1000)); // in seconds

  const days = Math.floor(diff / (24 * 3600));
  const hours = Math.floor((diff % (24 * 3600)) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;

  return {
    raw: diff,
    formatted: `${days}d ${hours}h ${minutes}m ${seconds}s`,
  };
};


  useEffect(() => {
    api
      .get("/products")
      .then((response) => {
        setProducts(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Failed to fetch products:", error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
  const interval = setInterval(() => {
    const newTimers = {};
    products.forEach((product) => {
      const countdown = calculateTimeLeft(product.created_at, product.auction_duration);
      newTimers[product.id] = countdown;
    });
    setTimers(newTimers);
  }, 1000);

  return () => clearInterval(interval);
}, [products]);


  if (loading) return <p className="text-center mt-10">Loading products...</p>;

  return (
    <>
      <Navbar />
      {/* Banner Slider */}
      <div className="flex justify-center items-center w-full mt-6">
        <div className="relative w-[95%] max-w-6xl overflow-hidden rounded-lg">
          <Slider
            dots={true}
            infinite={true}
            autoplay={true}
            autoplaySpeed={2000}
            slidesToShow={3}
            slidesToScroll={1}
            arrows={true}
          >
            {bannerImages.map((img, index) => (
              <div key={index} className="px-2">
                <img
                  src={img}
                  alt={`banner-${index}`}
                  className="w-full h-48 md:h-64 lg:h-72 object-cover rounded-lg"
                />
              </div>
            ))}
          </Slider>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="group border border-gray-300 rounded-lg shadow-md overflow-hidden bg-white "
          >
<div className="relative overflow-hidden ">
    {product.images?.length > 0 && (
      <img
        src={`${backendUrl}${product.images[0].url}`}
        alt={product.name}
        className="w-full h-64 object-contain transform transition-transform duration-300 ease-in-out group-hover:scale-110"
      />
    )}

    <div className="absolute top-2 left-2 bg-yellow-300 text-yellow-900 px-3 py-1 rounded-full text-xs font-semibold">
      {product.category}
    </div>
    <div className="absolute top-2 right-2 bg-black text-white px-2 py-1 rounded text-xs">
      {product.condition}
    </div>
  </div>
            <div className="p-4">
              <div className="mb-2">
                <h3 className="font-bold text-xl">{product.brand}</h3>
                <h4 className="text-sm text-gray-600">{product.name}</h4>
              </div>
              <p className="text-gray-600 mt-1 text-sm">
                {product.description?.length > 50
                  ? product.description.substring(0, 50) + "..."
                  : product.description}
              </p>
              <div className="mt-3 space-y-1">
  {/* Starting Bid */}
  <p className="text-sm text-gray-600">
    Starting Bid: <span className="text-lg font-bold text-black">₹{product.starting_bid}</span>
  </p>

  {/* Live Countdown */}
  <p className="text-sm text-gray-600">
    Time Left: <span className="text-md font-semibold text-black">{timers[product.id]?.formatted || "Loading..."}</span>
  </p>

  {/* Current Bid */}
  <p className="text-blue-600 font-semibold text-sm">
    {product.current_bid ? `Current Bid: ₹${product.current_bid}` : ""}
  </p>
</div>

              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => setSelectedProduct(product)}
                  className="flex-1 border border-gray-300 rounded-md py-2 text-sm font-semibold hover:bg-gray-100"
                >
                  View Details
                </button>
                <button
  onClick={() => setBidProduct(product)}  
  className="flex-1 bg-black text-white rounded-md py-2 text-sm font-semibold hover:bg-gray-800"
>
  Place Bid
</button>



              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Product Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm flex justify-center items-center z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProduct(null);
          }}
        >
          <div className="relative">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute -top-10 right-0 flex items-center justify-center text-gray-600 hover:text-white transition-transform duration-300 hover:rotate-90"
            >
              ✕
            </button>
            <div className="bg-white w-[90%] md:w-[450px] p-6 rounded-2xl shadow-lg flex flex-col items-center max-h-[90vh] overflow-y-auto">
              {/* Product Image */}
              {selectedProduct.images?.length > 0 && (
                <img
                  src={`${backendUrl}${selectedProduct.images[0].url}`}
                  alt={selectedProduct.name}
                  className="w-full h-64 object-contain rounded-lg"
                />
              )}
              {/* Product Details */}
<div className="mt-4 text-center w-full">
  <div className="mb-2">
    <h2 className="text-2xl font-bold">{selectedProduct.brand}</h2>
    <h3 className="text-lg text-gray-600">{selectedProduct.name}</h3>
  </div>

  <div className="mb-3">
    <span className="bg-gray-100 px-3 py-1 rounded-full text-sm text-gray-700 mr-2">
      {selectedProduct.category}
    </span>
    <span className="bg-gray-800 text-white px-3 py-1 rounded-full text-sm">
      {selectedProduct.condition}
    </span>
  </div>

  <p className="text-gray-600 mt-2 text-sm leading-relaxed">
    {selectedProduct.description}
  </p>

  {/* Auction Countdown */}
  <div className="mt-4 space-y-1 text-sm text-left">
    <p className="text-gray-700">
      Time Left: <span className="font-bold text-black text-base">{timers[selectedProduct.id]?.formatted || "Loading..."}</span>
    </p>

    <p className="text-gray-700">
      Starting Bid: <span className="font-bold text-black text-base">₹{selectedProduct.starting_bid}</span>
    </p>

    <p className="text-gray-700">
      Current Bid: <span className="font-bold text-blue-600 text-base">
        {selectedProduct.current_bid ? `₹${selectedProduct.current_bid}` : "—"}
      </span>
    </p>
  </div>
</div>

              {/* Buttons */}
              <div className="mt-6 flex w-full gap-3">
                <button
  onClick={() => setBidProduct(selectedProduct)}
  className="flex-1 bg-black text-white rounded-md py-2 text-sm font-semibold hover:bg-gray-800"
>
  Place Bid
</button>


                <button className="flex-1 bg-pink-600 text-white rounded-lg py-2 text-sm font-semibold hover:bg-pink-700">
                  Wishlist
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {bidProduct && (
  <BidModal
    product={bidProduct}
    onClose={() => setBidProduct(null)}
    onBidPlaced={(newBid) => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === bidProduct.id
            ? { ...p, current_bid: newBid.amount }
            : p
        )
      );
      setBidProduct(null);
    }}
  />
)}

    </>
  );
};

export default BuyersDashboard;