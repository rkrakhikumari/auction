import { useState, useRef, useEffect } from "react";
import { ShoppingCart, Heart } from "lucide-react";
import CartDrawer from "./CartDrawer";
import { useNavigate } from "react-router-dom"; // If using React Router

export default function Navbar({ user }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistItems] = useState(3);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate(); // Optional, for redirecting

  const getInitials = (name) => {
    if (!name) return "";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setShowDropdown(false);
    // Redirect to login or home page if needed
    navigate("/login"); // or navigate("/")
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="bg-white border border-gray-300 px-6 py-4 flex justify-between items-center relative z-50">
      {/* Left */}
      <div className="flex items-center space-x-2">
        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-black text-white" />
        <span className="text-xl font-semibold">LuxuryAuction</span>
      </div>

      {/* Right */}
      <div className="flex items-center space-x-6">
        {/* Cart */}
        <div
          onClick={() => setCartOpen(true)}
          className="relative cursor-pointer"
        >
          <ShoppingCart className="w-6 h-6 text-gray-700 hover:text-black" />
        </div>


        {/* User Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 text-gray-700 font-bold focus:outline-none hover:cursor-pointer"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            {getInitials(user?.name || "B")}
          </button>

          {/* Dropdown Menu */}
          <div
            className={`absolute right-0 mt-2 bg-white shadow-lg rounded-md py-2 px-4 text-sm text-gray-700 transition-all duration-200 origin-top-right ${
              showDropdown
                ? "opacity-100 scale-100 visible"
                : "opacity-0 scale-95 invisible pointer-events-none"
            }`}
          >
            <button
              onClick={handleLogout}
              className="hover:text-red-500 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Cart Drawer */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </nav>
  );
}
