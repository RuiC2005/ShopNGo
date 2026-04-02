import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

const LEGACY_STORAGE_KEY = "shopngo_compare_items";
const MAX_COMPARE_ITEMS = 3;

const getCompareStorageKey = (userId) => `compare:${userId}`;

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

export function useCompare() {
  const [compareItems, setCompareItems] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [hasLoadedCompare, setHasLoadedCompare] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const nextUserId = user?.uid ?? null;
      const nextStorageKey = nextUserId ? getCompareStorageKey(nextUserId) : null;

      setCurrentUserId(nextUserId);

      if (!nextStorageKey) {
        setCompareItems([]);
        setHasLoadedCompare(true);
        removeCompareItems(LEGACY_STORAGE_KEY);
        window.dispatchEvent(new Event("compare-updated"));
        return;
      }

      const savedUserCompare = readCompareItems(nextStorageKey);

      if (savedUserCompare.length > 0) {
        setCompareItems(savedUserCompare);
      } else {
        const legacyCompare = readCompareItems(LEGACY_STORAGE_KEY);
        setCompareItems(legacyCompare);

        if (legacyCompare.length > 0) {
          writeCompareItems(nextStorageKey, legacyCompare);
        }
      }

      setHasLoadedCompare(true);
      removeCompareItems(LEGACY_STORAGE_KEY);
      window.dispatchEvent(new Event("compare-updated"));
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const syncCompareItems = () => {
      if (!currentUserId) {
        setCompareItems([]);
        return;
      }

      setCompareItems(readCompareItems(getCompareStorageKey(currentUserId)));
    };

    window.addEventListener("storage", syncCompareItems);
    window.addEventListener("compare-updated", syncCompareItems);

    return () => {
      window.removeEventListener("storage", syncCompareItems);
      window.removeEventListener("compare-updated", syncCompareItems);
    };
  }, [currentUserId]);

  useEffect(() => {
    if (!hasLoadedCompare || !currentUserId) {
      return;
    }

    writeCompareItems(getCompareStorageKey(currentUserId), compareItems);
  }, [compareItems, currentUserId, hasLoadedCompare]);

  const addToCompare = useCallback((product) => {
    if (!currentUserId) {
      return {
        success: false,
        message: "Sign in to save products to compare.",
      };
    }

    const storageKey = getCompareStorageKey(currentUserId);
    const currentItems = readCompareItems(storageKey);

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

    const newItem = {
      id: product.id,
      title: product.title || "",
      price: Number(product.price || 0),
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
    writeCompareItems(storageKey, updatedItems);
    setCompareItems(updatedItems);

    return {
      success: true,
      message: "Product added to compare.",
    };
  }, [currentUserId]);

  const removeFromCompare = useCallback((productId) => {
    if (!currentUserId) {
      setCompareItems([]);
      return;
    }

    const storageKey = getCompareStorageKey(currentUserId);
    const currentItems = readCompareItems(storageKey);
    const updatedItems = currentItems.filter((item) => item.id !== productId);
    writeCompareItems(storageKey, updatedItems);
    setCompareItems(updatedItems);
  }, [currentUserId]);

  const clearCompare = useCallback(() => {
    if (!currentUserId) {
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