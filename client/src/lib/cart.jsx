import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const KEY = 'krishikare-cart';
function savedCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// The cart is a list of { product id, quantity }. It is saved in the browser, so
// it survives a refresh. Names and prices are always loaded fresh from the server.
export function CartProvider({ children }) {
  const [items, setItems] = useState(savedCart);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      // Private browsing can block storage. The cart still works until the tab closes.
    }
  }, [items]);

  const value = {
    items,
    add: (product, quantity) =>
      setItems((list) => {
        const existing = list.find((i) => i.product === product);
        if (!existing) return [...list, { product, quantity }];
        return list.map((i) => (i === existing ? { ...i, quantity: i.quantity + quantity } : i));
      }),
    setQuantity: (product, quantity) => setItems((list) => list.map((i) => (i.product === product ? { ...i, quantity } : i))),
    remove: (product) => setItems((list) => list.filter((i) => i.product !== product)),
    clear: () => setItems([]),
  };
  return <CartContext value={value}>{children}</CartContext>;
}
