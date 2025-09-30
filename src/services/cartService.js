import api from "../utils/api";

export const getCart = () => {
  const token = localStorage.getItem("token");
  return api.get("/cart/", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const removeCartItem = (itemId) => {
  const token = localStorage.getItem("token");
  return api.delete(`/cart/${itemId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const getCartCount = () => {
  const token = localStorage.getItem("token");
  return api.get("/cart/count", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};

export const checkout = (paymentMethod) => {
  const token = localStorage.getItem("token");
  return api.post("/cart/checkout", {
    payment_method: paymentMethod
  }, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};