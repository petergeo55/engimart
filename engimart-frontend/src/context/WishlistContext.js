import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const storage = {
  getItem: (key) => Platform.OS === 'web' ? Promise.resolve(localStorage.getItem(key)) : SecureStore.getItemAsync(key),
  setItem: (key, value) => Platform.OS === 'web' ? Promise.resolve(localStorage.setItem(key, value)) : SecureStore.setItemAsync(key, value),
};

const WishlistContext = createContext({});

const reducer = (state, action) => {
  switch (action.type) {
    case 'TOGGLE': {
      const exists = state.find((i) => i._id === action.item._id);
      return exists ? state.filter((i) => i._id !== action.item._id) : [...state, action.item];
    }
    case 'LOAD': return action.items;
    default:     return state;
  }
};

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, dispatch] = useReducer(reducer, []);

  useEffect(() => { storage.getItem('wishlistItems').then((v) => { if (v) dispatch({ type: 'LOAD', items: JSON.parse(v) }); }).catch(() => {}); }, []);
  useEffect(() => { storage.setItem('wishlistItems', JSON.stringify(wishlistItems)).catch(() => {}); }, [wishlistItems]);

  const toggleWishlist = (item)  => dispatch({ type: 'TOGGLE', item });
  const isWishlisted   = (id)    => wishlistItems.some((i) => i._id === id);

  return (
    <WishlistContext.Provider value={{ wishlistItems, toggleWishlist, isWishlisted }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
