import React, { createContext, useContext, useState, useEffect } from 'react';
import { Course, Combo, CartItem, CourseMode } from '../types';

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  totalMrp: number;
  totalPartnerPrice: number;
  totalSavings: number;
  cartNotification: string | null;
  dismissNotification: () => void;
  addCourse: (course: Course, options?: { mode?: CourseMode; attempt?: string; validity?: string; views?: string }) => boolean;
  addCombo: (combo: Combo, options?: { mode?: CourseMode; attempt?: string; validity?: string; views?: string }) => boolean;
  removeItem: (cartItemId: string) => void;
  updateItemOptions: (cartItemId: string, updates: Partial<CartItem>) => void;
  clearCart: () => void;
  isInCart: (id: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('ca_hub_cart');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });
  const [cartNotification, setCartNotification] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('ca_hub_cart', JSON.stringify(items));
    } catch (e) {
      console.error(e);
    }
  }, [items]);

  const dismissNotification = () => setCartNotification(null);

  const addCourse = (
    course: Course,
    options?: { mode?: CourseMode; attempt?: string; validity?: string; views?: string }
  ): boolean => {
    const existingIndex = items.findIndex(
      i => i.itemType === 'course' && (i.item as Course).courseId === course.courseId
    );

    if (existingIndex > -1) {
      // Prevent duplicate purchase & update options if new options passed
      const updated = [...items];
      updated[existingIndex] = {
        ...updated[existingIndex],
        selectedMode: options?.mode || updated[existingIndex].selectedMode,
        selectedAttempt: options?.attempt || updated[existingIndex].selectedAttempt,
        selectedValidity: options?.validity || updated[existingIndex].selectedValidity,
        selectedViews: options?.views || updated[existingIndex].selectedViews,
      };
      setItems(updated);
      setCartNotification(`"${course.courseName}" is already in your cart. Batch preferences updated!`);
      setTimeout(() => setCartNotification(null), 4000);
      return false; // Not a new addition
    }

    const newItem: CartItem = {
      cartItemId: `cart_crs_${course.courseId}_${Date.now()}`,
      itemType: 'course',
      item: course,
      selectedMode: options?.mode || course.mode,
      selectedAttempt: options?.attempt || course.attempt,
      selectedValidity: options?.validity || course.validity,
      selectedViews: options?.views || course.views,
      partnerPrice: course.partnerPrice,
      mrp: course.mrp,
      discountAmount: course.discountAmount,
    };

    setItems(prev => [newItem, ...prev]);
    setCartNotification(`Added "${course.courseName}" to your cart at ₹${course.partnerPrice.toLocaleString('en-IN')}`);
    setTimeout(() => setCartNotification(null), 4000);
    return true;
  };

  const addCombo = (
    combo: Combo,
    options?: { mode?: CourseMode; attempt?: string; validity?: string; views?: string }
  ): boolean => {
    const existingIndex = items.findIndex(
      i => i.itemType === 'combo' && (i.item as Combo).comboId === combo.comboId
    );

    if (existingIndex > -1) {
      const updated = [...items];
      updated[existingIndex] = {
        ...updated[existingIndex],
        selectedMode: options?.mode || updated[existingIndex].selectedMode,
        selectedAttempt: options?.attempt || updated[existingIndex].selectedAttempt,
        selectedValidity: options?.validity || updated[existingIndex].selectedValidity,
        selectedViews: options?.views || updated[existingIndex].selectedViews,
      };
      setItems(updated);
      setCartNotification(`"${combo.comboName}" is already in your cart.`);
      setTimeout(() => setCartNotification(null), 4000);
      return false;
    }

    const newItem: CartItem = {
      cartItemId: `cart_cmb_${combo.comboId}_${Date.now()}`,
      itemType: 'combo',
      item: combo,
      selectedMode: options?.mode || combo.mode,
      selectedAttempt: options?.attempt || combo.attempt,
      selectedValidity: options?.validity || combo.validity,
      selectedViews: options?.views || combo.views,
      partnerPrice: combo.partnerPrice,
      mrp: combo.mrp,
      discountAmount: combo.discountAmount,
    };

    setItems(prev => [newItem, ...prev]);
    setCartNotification(`Added combo "${combo.comboName}" to your cart (Save ₹${combo.discountAmount.toLocaleString('en-IN')})`);
    setTimeout(() => setCartNotification(null), 4000);
    return true;
  };

  const removeItem = (cartItemId: string) => {
    setItems(prev => prev.filter(i => i.cartItemId !== cartItemId));
  };

  const updateItemOptions = (cartItemId: string, updates: Partial<CartItem>) => {
    setItems(prev =>
      prev.map(item => {
        if (item.cartItemId === cartItemId) {
          return { ...item, ...updates };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const isInCart = (id: string) => {
    return items.some(
      i =>
        (i.itemType === 'course' && (i.item as Course).courseId === id) ||
        (i.itemType === 'combo' && (i.item as Combo).comboId === id)
    );
  };

  const totalMrp = items.reduce((acc, curr) => acc + curr.mrp, 0);
  const totalPartnerPrice = items.reduce((acc, curr) => acc + curr.partnerPrice, 0);
  const totalSavings = Math.max(0, totalMrp - totalPartnerPrice);
  const itemCount = items.length;

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        totalMrp,
        totalPartnerPrice,
        totalSavings,
        cartNotification,
        dismissNotification,
        addCourse,
        addCombo,
        removeItem,
        updateItemOptions,
        clearCart,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
