import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, documentId, onSnapshot, query, where } from 'firebase/firestore';
import { auth } from '../firebase';
import { db } from '../firebase';

const CartContext = createContext();

const LEGACY_CART_STORAGE_KEY = 'cart';

const getCartStorageKey = (userId) => `cart:${userId}`;

const chunkArray = (items, size) => {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
};

const readCartFromStorage = (storageKey) => {
  if (!storageKey) {
    return [];
  }

  try {
    const savedCart = localStorage.getItem(storageKey);
    return savedCart ? JSON.parse(savedCart) : [];
  } catch (error) {
    console.error(`Error loading cart from localStorage key "${storageKey}":`, error);
    return [];
  }
};

const writeCartToStorage = (storageKey, items) => {
  if (!storageKey) {
    return;
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
  } catch (error) {
    console.error(`Error saving cart to localStorage key "${storageKey}":`, error);
  }
};

const removeCartFromStorage = (storageKey) => {
  try {
    localStorage.removeItem(storageKey);
  } catch (error) {
    console.error(`Error removing cart from localStorage key "${storageKey}":`, error);
  }
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [toastMessage, setToastMessage] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [hasLoadedCart, setHasLoadedCart] = useState(false);
  const toastTimeoutRef = useRef(null);

  const showToast = (message) => {
    setToastMessage(message);

    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }

    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimeoutRef.current = null;
    }, 3000);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const nextUserId = user?.uid ?? null;
      const nextStorageKey = nextUserId ? getCartStorageKey(nextUserId) : null;

      setCurrentUserId(nextUserId);

      if (!nextStorageKey) {
        setCartItems([]);
        setHasLoadedCart(true);
        removeCartFromStorage(LEGACY_CART_STORAGE_KEY);
        return;
      }

      const savedUserCart = readCartFromStorage(nextStorageKey);

      if (savedUserCart.length > 0) {
        setCartItems(savedUserCart);
      } else {
        const legacyCart = readCartFromStorage(LEGACY_CART_STORAGE_KEY);
        setCartItems(legacyCart);

        if (legacyCart.length > 0) {
          writeCartToStorage(nextStorageKey, legacyCart);
        }
      }

      setHasLoadedCart(true);
      removeCartFromStorage(LEGACY_CART_STORAGE_KEY);
    });

    return () => {
      unsubscribe();

      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!hasLoadedCart || !currentUserId) {
      return;
    }

    writeCartToStorage(getCartStorageKey(currentUserId), cartItems);
  }, [cartItems, currentUserId, hasLoadedCart]);

  useEffect(() => {
    if (!currentUserId || cartItems.length === 0) {
      return;
    }

    const productIds = [...new Set(cartItems.map((item) => item.id).filter(Boolean))];
    if (productIds.length === 0) {
      return;
    }

    const productSnapshots = new Map();

    const applyPriceUpdates = () => {
      setCartItems((prevItems) => {
        let changed = false;

        const updatedItems = prevItems.map((item) => {
          const productData = productSnapshots.get(item.id);
          if (!productData) {
            return item;
          }

          const nextPrice = Number(productData.price || 0);
          const nextPreviousPrice = Number(productData.previousPrice || 0) || null;

          if (item.price === nextPrice && (item.previousPrice || null) === nextPreviousPrice) {
            return item;
          }

          changed = true;
          return {
            ...item,
            price: nextPrice,
            previousPrice: nextPreviousPrice,
          };
        });

        return changed ? updatedItems : prevItems;
      });
    };

    const unsubscribers = chunkArray(productIds, 10).map((idChunk) => {
      const productsQuery = query(
        collection(db, 'products'),
        where(documentId(), 'in', idChunk)
      );

      return onSnapshot(productsQuery, (snapshot) => {
        snapshot.docs.forEach((docSnap) => {
          productSnapshots.set(docSnap.id, docSnap.data());
        });
        applyPriceUpdates();
      });
    });

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [cartItems, currentUserId]);

  const addToCart = (product, quantity = 1) => {
    if (!currentUserId) {
      showToast('Sign in to save items to your cart.');
      return false;
    }

    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      if (existingItem) {
        return prevItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prevItems, { ...product, quantity }];
      }
    });

    showToast(`Added ${product.title} to your cart!`);
    return true;
  };

  const removeFromCart = (productId) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    getTotalPrice,
    getTotalItems,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-gray-900 text-white px-6 py-4 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.2)] flex items-center gap-3 z-[9999] transition-all transform translate-y-0 opacity-100">
          <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
          <span className="font-medium text-base">{toastMessage}</span>
        </div>
      )}
    </CartContext.Provider>
  );
};