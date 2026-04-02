import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, documentId, onSnapshot, query, where } from "firebase/firestore";
import { auth } from "../firebase";
import { db } from "../firebase";

const LEGACY_STORAGE_KEY = "shopngo_compare_items";
const MAX_COMPARE_ITEMS = 2;
let guestCompareItems = [];

const getCompareStorageKey = (userId) => `compare:${userId}`;

const normalizeCategory = (value) => String(value || "").trim().toLowerCase();

const chunkArray = (items, size) => {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
};

function sanitizeCompareItems(items) {
  const validItems = Array.isArray(items) ? items : [];
  if (validItems.length === 0) {
    return [];
  }

  const firstCategory = normalizeCategory(validItems[0]?.category);

  if (!firstCategory) {
    return validItems.slice(0, MAX_COMPARE_ITEMS);
  }

  return validItems
    .filter((item) => normalizeCategory(item?.category) === firstCategory)
    .slice(0, MAX_COMPARE_ITEMS);
}

function readCompareItems(storageKey) {
  if (!storageKey) return [];

  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(`Failed to read compare items from "${storageKey}":`, error);
    return [];
  }
}

function writeCompareItems(storageKey, items) {
  if (!storageKey) {
    return;
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
    window.dispatchEvent(new Event("compare-updated"));
  } catch (error) {
    console.error(`Failed to save compare items to "${storageKey}":`, error);
  }
}

function removeCompareItems(storageKey) {
  try {
    localStorage.removeItem(storageKey);
  } catch (error) {
    console.error(`Failed to remove compare items from "${storageKey}":`, error);
  }
}

function updateGuestCompareItems(items) {
  guestCompareItems = sanitizeCompareItems(items);
  window.dispatchEvent(new Event("compare-updated"));
}

export function useCompare() {
  const [compareItems, setCompareItems] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const nextUserId = user?.uid ?? null;
      const nextStorageKey = nextUserId ? getCompareStorageKey(nextUserId) : null;

      setCurrentUserId(nextUserId);

      if (!nextStorageKey) {
        guestCompareItems = sanitizeCompareItems(guestCompareItems);
        setCompareItems(guestCompareItems);
        removeCompareItems(LEGACY_STORAGE_KEY);
        return;
      }

      const savedUserCompare = sanitizeCompareItems(readCompareItems(nextStorageKey));

      if (savedUserCompare.length > 0) {
        writeCompareItems(nextStorageKey, savedUserCompare);
        setCompareItems(savedUserCompare);
      } else {
        const legacyCompare = sanitizeCompareItems(readCompareItems(LEGACY_STORAGE_KEY));
        setCompareItems(legacyCompare);

        if (legacyCompare.length > 0) {
          writeCompareItems(nextStorageKey, legacyCompare);
        }
      }

      removeCompareItems(LEGACY_STORAGE_KEY);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const syncCompareItems = () => {
      if (!currentUserId) {
        guestCompareItems = sanitizeCompareItems(guestCompareItems);
        setCompareItems(guestCompareItems);
        return;
      }

      const storageKey = getCompareStorageKey(currentUserId);
      const syncedItems = sanitizeCompareItems(readCompareItems(storageKey));
      setCompareItems(syncedItems);
    };

    window.addEventListener("storage", syncCompareItems);
    window.addEventListener("compare-updated", syncCompareItems);

    return () => {
      window.removeEventListener("storage", syncCompareItems);
      window.removeEventListener("compare-updated", syncCompareItems);
    };
  }, [currentUserId]);

  useEffect(() => {
    if (compareItems.length === 0) {
      return;
    }

    const productIds = [...new Set(compareItems.map((item) => item.id).filter(Boolean))];
    if (productIds.length === 0) {
      return;
    }

    const productSnapshots = new Map();

    const applyPriceUpdates = () => {
      const updateItems = (items) => {
        let changed = false;

        const updated = items.map((item) => {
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

        return changed ? updated : items;
      };

      setCompareItems((prevItems) => {
        const nextItems = updateItems(prevItems);

        if (nextItems === prevItems) {
          return prevItems;
        }

        if (!currentUserId) {
          updateGuestCompareItems(nextItems);
          return nextItems;
        }

        writeCompareItems(getCompareStorageKey(currentUserId), nextItems);
        return nextItems;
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
  }, [compareItems, currentUserId]);

  const addToCompare = useCallback((product) => {
    const isGuest = !currentUserId;
    const storageKey = isGuest ? null : getCompareStorageKey(currentUserId);
    const currentItems = isGuest
      ? sanitizeCompareItems(guestCompareItems)
      : sanitizeCompareItems(readCompareItems(storageKey));

    const alreadyExists = currentItems.some((item) => item.id === product.id);
    if (alreadyExists) {
      return {
        success: false,
        message: "This product is already in your compare list.",
      };
    }

    if (currentItems.length >= MAX_COMPARE_ITEMS) {
      return {
        success: false,
        message: `You can compare up to ${MAX_COMPARE_ITEMS} products at a time.`,
      };
    }

    if (currentItems.length > 0) {
      const compareCategory = normalizeCategory(currentItems[0].category);
      const nextCategory = normalizeCategory(product.category);

      if (
        (!compareCategory || !nextCategory) ||
        compareCategory !== nextCategory
      ) {
        return {
          success: false,
          message: "You can only compare products from the same category.",
        };
      }
    }

    const newItem = {
      id: product.id,
      title: product.title || "",
      price: Number(product.price || 0),
      previousPrice: Number(product.previousPrice || 0) || null,
      brand: product.brand || "",
      category: product.category || "",
      description: product.description || "",
      color: product.color || "",
      stock:
        typeof product.stock === "number" ? product.stock : Number(product.stock || 0),
      images: Array.isArray(product.images) ? product.images : [],
      variations: product.variations || [],
    };

    const updatedItems = [...currentItems, newItem];
    if (isGuest) {
      updateGuestCompareItems(updatedItems);
    } else {
      writeCompareItems(storageKey, updatedItems);
    }
    setCompareItems(updatedItems);

    return {
      success: true,
      message: isGuest
        ? "Product added to compare. Sign in to save your compare list."
        : "Product added to compare.",
    };
  }, [currentUserId]);

  const removeFromCompare = useCallback((productId) => {
    const isGuest = !currentUserId;
    const storageKey = isGuest ? null : getCompareStorageKey(currentUserId);
    const currentItems = isGuest
      ? sanitizeCompareItems(guestCompareItems)
      : readCompareItems(storageKey);
    const updatedItems = currentItems.filter((item) => item.id !== productId);

    if (isGuest) {
      updateGuestCompareItems(updatedItems);
    } else {
      writeCompareItems(storageKey, updatedItems);
    }

    setCompareItems(updatedItems);
  }, [currentUserId]);

  const clearCompare = useCallback(() => {
    if (!currentUserId) {
      updateGuestCompareItems([]);
      setCompareItems([]);
      return;
    }

    writeCompareItems(getCompareStorageKey(currentUserId), []);
    setCompareItems([]);
  }, [currentUserId]);

  const isInCompare = useCallback((productId) => {
    return compareItems.some((item) => item.id === productId);
  }, [compareItems]);

  return {
    compareItems,
    addToCompare,
    removeFromCompare,
    clearCompare,
    isInCompare,
    maxCompareItems: MAX_COMPARE_ITEMS,
  };
}