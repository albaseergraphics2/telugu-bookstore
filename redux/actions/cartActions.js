import {
  ADD_TO_CART,
  REMOVE_FROM_CART,
  CLEAR_CART,
  LOAD_CART,
} from "../constants/cartConstants";
import toast from "react-hot-toast";

export const loadCart = () => (dispatch) => {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  dispatch({
    type: LOAD_CART,
    payload: cart,
  });
};

// Add / Update Cart

export const addToCart = (book, qty) => (dispatch, getState) => {
  const maxQuantity = Number(book.maxQuantity) || 5;

  if (qty > maxQuantity) {
    toast.error(`Maximum ${maxQuantity} copies allowed for this book`);
    return false;
  }

  if (qty < 1) return false;

  dispatch({
    type: ADD_TO_CART,
    payload: {
      ...book,
      maxQuantity,
      qty,
    },
  });

  localStorage.setItem(
    "cart",
    JSON.stringify(getState().cart.cartItems)
  );

  return true;
};


// Remove Item
export const removeFromCart = (slug) => (dispatch, getState) => {
  dispatch({
    type: REMOVE_FROM_CART,
    payload: slug,
  });

  localStorage.setItem(
    "cart",
    JSON.stringify(getState().cart.cartItems)
  );
};

// Clear Cart
export const clearCart = () => (dispatch) => {
  dispatch({
    type: CLEAR_CART,
  });

  localStorage.removeItem("cart");
};