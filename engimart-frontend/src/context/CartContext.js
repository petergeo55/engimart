import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const storage = {
  getItem: (key) => Platform.OS === 'web' ? Promise.resolve(localStorage.getItem(key)) : SecureStore.getItemAsync(key),
  setItem: (key, value) => Platform.OS === 'web' ? Promise.resolve(localStorage.setItem(key, value)) : SecureStore.setItemAsync(key, value),
};

const CartContext = createContext({});

const reducer = (state, action) => {
  switch (action.type) {
    case 'ADD': {
      const exists = state.find((i) => i._id === action.item._id);
      if (exists) return state.map((i) => i._id === action.item._id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...state, { ...action.item, quantity: 1 }];
    }
    case 'REMOVE':   return state.filter((i) => i._id !== action.id);
    case 'INC':      return state.map((i) => i._id === action.id ? { ...i, quantity: i.quantity + 1 } : i);
    case 'DEC':      return state.map((i) => i._id === action.id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i);
    case 'CLEAR':    return [];
    case 'LOAD':     return action.items;
    default:         return state;
  }
};

export const CartProvider = ({ children }) => {
  const [cartItems, dispatch] = useReducer(reducer, []);

  useEffect(() => { storage.getItem('cartItems').then((v) => { if (v) dispatch({ type: 'LOAD', items: JSON.parse(v) }); }).catch(() => {}); }, []);
  useEffect(() => { storage.setItem('cartItems', JSON.stringify(cartItems)).catch(() => {}); }, [cartItems]);

  const addToCart      = (item) => dispatch({ type: 'ADD', item });
  const removeFromCart = (id)   => dispatch({ type: 'REMOVE', id });
  const increaseQty    = (id)   => dispatch({ type: 'INC', id });
  const decreaseQty    = (id)   => dispatch({ type: 'DEC', id });
  const clearCart      = ()     => dispatch({ type: 'CLEAR' });

  const totalItems = cartItems.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, totalItems, totalPrice, addToCart, removeFromCart, increaseQty, decreaseQty, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
