import { createContext, useContext, useEffect, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, documentId, onSnapshot, query, where } from "firebase/firestore";
import { auth } from "../firebase";
import { db } from "../firebase";

const WishlistContext = createContext();

const LEGACY_WISHLIST_STORAGE_KEY = "wishlistItems";

const getWishlistStorageKey = (userId) => `wishlist:${userId}`;

const chunkArray = (items, size) => {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
};

const readWishlistFromStorage = (storageKey) => {
  if (!storageKey) {
    return [];
  }

  try {
    const savedItems = localStorage.getItem(storageKey);
    return savedItems ? JSON.parse(savedItems) : [];
  } catch (error) {
    console.error(`Error loading wishlist from localStorage key "${storageKey}":`, error);
    return [];
  }
};

const writeWishlistToStorage = (storageKey, items) => {
  if (!storageKey) {
    return;
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
  } catch (error) {
    console.error(`Error saving wishlist to localStorage key "${storageKey}":`, error);
  }
};

const removeWishlistFromStorage = (storageKey) => {
  try {
    localStorage.removeItem(storageKey);
  } catch (error) {
    console.error(`Error removing wishlist from localStorage key "${storageKey}":`, error);
  }
};

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [hasLoadedWishlist, setHasLoadedWishlist] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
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
      const nextStorageKey = nextUserId ? getWishlistStorageKey(nextUserId) : null;

      setCurrentUserId(nextUserId);

      if (!nextStorageKey) {
        setWishlistItems([]);
        setHasLoadedWishlist(true);
        removeWishlistFromStorage(LEGACY_WISHLIST_STORAGE_KEY);
        return;
      }

      const savedUserWishlist = readWishlistFromStorage(nextStorageKey);

      if (savedUserWishlist.length > 0) {
        setWishlistItems(savedUserWishlist);
      } else {
        const legacyWishlist = readWishlistFromStorage(LEGACY_WISHLIST_STORAGE_KEY);
        setWishlistItems(legacyWishlist);

        if (legacyWishlist.length > 0) {
          writeWishlistToStorage(nextStorageKey, legacyWishlist);
        }
      }

      setHasLoadedWishlist(true);
      removeWishlistFromStorage(LEGACY_WISHLIST_STORAGE_KEY);
    });

    return () => {
      unsubscribe();

      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!hasLoadedWishlist || !currentUserId) {
      return;
    }

    writeWishlistToStorage(getWishlistStorageKey(currentUserId), wishlistItems);
  }, [wishlistItems, currentUserId, hasLoadedWishlist]);

  useEffect(() => {
    if (!currentUserId || wishlistItems.length === 0) {
      return;
    }

    const productIds = [...new Set(wishlistItems.map((item) => item.id).filter(Boolean))];
    if (productIds.length === 0) {
      return;
    }

    const productSnapshots = new Map();

    const applyPriceUpdates = () => {
      setWishlistItems((prevItems) => {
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
        collection(db, "products"),
        where(documentId(), "in", idChunk)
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
  }, [wishlistItems, currentUserId]);

  function addToWishlist(product) {
    if (!currentUserId) {
      showToast("Sign in to save items to your wishlist.");
      return false;
    }

    let wasAdded = false;

    setWishlistItems((prev) => {
      const alreadyExists = prev.some((item) => item.id === product.id);
      if (alreadyExists) return prev;
      wasAdded = true;
      return [...prev, product];
    });

    if (wasAdded) {
      showToast(`Added ${product.title} to your wishlist!`);
    }

    return wasAdded;
  }

  function removeFromWishlist(productId) {
    setWishlistItems((prev) =>
      prev.filter((item) => item.id !== productId)
    );
  }

  function isInWishlist(productId) {
    return wishlistItems.some((item) => item.id === productId);
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
      }}
    >
      {children}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[9999] flex items-center gap-3 rounded-xl bg-gray-900 px-6 py-4 text-white shadow-[0_10px_40px_rgba(0,0,0,0.2)] transition-all transform translate-y-0 opacity-100">
          <svg className="h-6 w-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
          <span className="text-base font-medium">{toastMessage}</span>
        </div>
      )}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}