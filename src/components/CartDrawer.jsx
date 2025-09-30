import { X, ShoppingCart, CreditCard } from "lucide-react";
import { useEffect, useState } from "react";
import { getCart, removeCartItem, checkout } from "../services/cartService";

const backendUrl = "http://localhost:8000";

export default function CartDrawer({ isOpen, onClose }) {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  const loadCart = () => {
    setLoading(true);
    getCart()
      .then((res) => setCartItems(res.data))
      .catch((err) => console.error("Error fetching cart:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isOpen) loadCart();
  }, [isOpen]);

  const handleRemove = (id) => {
    if (!window.confirm("Remove this item from cart?")) return;
    
    removeCartItem(id)
      .then(() => {
        loadCart();
        alert("Item removed from cart");
      })
      .catch((err) => {
        console.error("Error removing item:", err);
        alert("Failed to remove item");
      });
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert("Your cart is empty");
      return;
    }

    setCheckingOut(true);
    checkout("credit_card")
      .then((res) => {
        alert(`Payment successful! Total: $${res.data.total}`);
        loadCart(); // Refresh cart (should be empty now)
        onClose();
      })
      .catch((err) => {
        console.error("Checkout failed:", err);
        alert("Checkout failed. Please try again.");
      })
      .finally(() => setCheckingOut(false));
  };

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => sum + item.price, 0);
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
  className="fixed inset-0 bg-black/10 backdrop-blur-sm z-10 transition-all duration-300"
  onClick={onClose}
/>

      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 z-50 flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-6 h-6" />
            <h2 className="text-xl font-bold">Your Cart</h2>
            <span className="bg-black text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">
              {cartItems.length}
            </span>
          </div>
          <button 
  onClick={onClose}
  className="group hover:bg-gray-200 rounded-full p-2 transition-colors"
>
  <X className="w-6 h-6 text-gray-600 transform transition-transform duration-300 group-hover:rotate-90" />
</button>

        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex justify-center items-center h-full">
              <p className="text-gray-500">Loading...</p>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingCart className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg">Your cart is empty</p>
              <p className="text-gray-400 text-sm mt-2">
                Win an auction to add items to your cart
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex gap-4">
                    {/* Product Image */}
                    {item.product?.images && item.product.images.length > 0 ? (
                      <img
                        src={`${backendUrl}${item.product.images[0].url}`}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                        <span className="text-gray-500 text-xs">No image</span>
                      </div>
                    )}

                    {/* Product Details */}
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">{item.product?.brand}</h3>
                      <p className="text-gray-600 text-sm">{item.product?.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs">
                          {item.product?.condition}
                        </span>
                        <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs">
                          Won Bid
                        </span>
                      </div>
                      
                      {/* Price */}
                      <div className="mt-2 flex justify-between items-center">
                        <p className="text-xl font-bold text-green-600">
                          ${item.price.toLocaleString()}
                        </p>
                        <button
                          onClick={() => handleRemove(item.id)}
                          className="text-red-500 hover:text-red-700 text-sm font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer with Total and Checkout */}
        {cartItems.length > 0 && (
          <div className="border-t border-gray-200 p-6 bg-gray-50">
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold">${calculateTotal().toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Tax</span>
                <span className="font-semibold">Calculated at checkout</span>
              </div>
              <div className="border-t border-gray-300 pt-2 mt-2">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">Total</span>
                  <span className="text-2xl font-bold text-green-600">
                    ${calculateTotal().toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={checkingOut}
              className="w-full text-white py-4 rounded-lg font-bold text-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 disabled:bg-gray-400"
            >
              <CreditCard className="w-5 h-5" />
              {checkingOut ? "Processing..." : "Proceed to Checkout"}
            </button>

            <p className="text-xs text-gray-500 text-center mt-3">
              Secure payment processing
            </p>
          </div>
        )}
      </div>
    </>
  );
}