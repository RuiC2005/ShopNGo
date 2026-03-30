import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "shopngo_compare_items";
const MAX_COMPARE_ITEMS = 3;

function readCompareItems() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Failed to read compare items:", error);
    return [];
  }
}

function writeCompareItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("compare-updated"));
}

export function useCompare() {
  const [compareItems, setCompareItems] = useState(() => readCompareItems());

  useEffect(() => {
    const syncCompareItems = () => {
      setCompareItems(readCompareItems());
    };

    window.addEventListener("storage", syncCompareItems);
    window.addEventListener("compare-updated", syncCompareItems);

    return () => {
      window.removeEventListener("storage", syncCompareItems);
      window.removeEventListener("compare-updated", syncCompareItems);
    };
  }, []);

  const addToCompare = useCallback((product) => {
    const currentItems = readCompareItems();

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
    writeCompareItems(updatedItems);
    setCompareItems(updatedItems);

    return {
      success: true,
      message: "Product added to compare.",
    };
  }, []);

  const removeFromCompare = useCallback((productId) => {
    const currentItems = readCompareItems();
    const updatedItems = currentItems.filter((item) => item.id !== productId);
    writeCompareItems(updatedItems);
    setCompareItems(updatedItems);
  }, []);

  const clearCompare = useCallback(() => {
    writeCompareItems([]);
    setCompareItems([]);
  }, []);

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