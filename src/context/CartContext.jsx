import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('luxeshop_cart')) || []; } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('luxeshop_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, quantity = 1, selectedSize = null, selectedColor = null) => {
    setCart(prev => {
      const key = `${product.id}-${selectedSize}-${selectedColor}`;
      const existing = prev.find(i => `${i.id}-${i.selectedSize}-${i.selectedColor}` === key);
      if (existing) return prev.map(i => `${i.id}-${i.selectedSize}-${i.selectedColor}` === key ? { ...i, quantity: i.quantity + quantity } : i);
      return [...prev, { ...product, quantity, selectedSize, selectedColor, cartKey: key }];
    });
  };

  const removeFromCart = (cartKey) => setCart(prev => prev.filter(i => i.cartKey !== cartKey));

  const updateQuantity = (cartKey, quantity) => {
    if (quantity <= 0) return removeFromCart(cartKey);
    setCart(prev => prev.map(i => i.cartKey === cartKey ? { ...i, quantity } : i));
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
