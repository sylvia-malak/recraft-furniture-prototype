import React, { createContext, useContext, useState } from 'react';
import type {
    User, Product, Order, OrderItem, RepairRequest,
    ReturnRequest, Feedback, NotificationItem, Role, OrderStatus
} from '../types/index';
import {
  initialUsers, initialProducts, initialOrders,
  initialRepairRequests, initialReturnRequests,
  initialFeedbacks, initialNotifications
} from '../data/mockData';

interface SystemContextType {
  currentUser: User | null;
  users: User[];
  products: Product[];
  cart: { product: Product; quantity: number }[];
  orders: Order[];
  repairRequests: RepairRequest[];
  returnRequests: ReturnRequest[];
  feedbacks: Feedback[];
  notifications: NotificationItem[];

  // Auth & Profile (Activity 5)
  login: (email: string, password: string) => { success: boolean; message?: string };
  signUp: (name: string, email: string, password: string, role: Role, address?: string) => { success: boolean; message?: string };
  logout: () => void;
  updateProfile: (name: string, address: string) => void;
  markNotificationsRead: () => void;

  // Cart & Place Order (Activity 1)
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (paymentMethod: string, simulateFailure?: boolean) => { success: boolean; message: string; orderId?: string };

  // Shipping & Tracking (Activity 1 & Workshop)
  updateShipping: (orderId: string, status: OrderStatus) => void;

  // Return / Refund (Activity 2)
  requestReturn: (orderId: string, reason: string) => { success: boolean; message: string };
  processReturnRequest: (returnId: string, approve: boolean) => void;

  // Repair Quote (Activity 3)
  requestRepair: (item: string, description: string) => void;
  submitQuote: (repairId: string, price: number, days: number, notes?: string) => void;
  answerQuote: (repairId: string, accept: boolean) => void;
  hireArtisanAndComplete: (repairId: string, artisanName: string, markCompleted: boolean) => void;

  // Feedback & Support Team (Activity 4)
  submitFeedback: (orderId: string, rating: number, comment: string) => void;
  toggleFeedbackVisibility: (feedbackId: string) => void;
  addListing: (product: Omit<Product, 'id'>) => void;
  updateListing: (productId: string, price: number, stock: number) => void;
}

const SystemContext = createContext<SystemContextType | undefined>(undefined);

export const SystemProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [repairRequests, setRepairRequests] = useState<RepairRequest[]>(initialRepairRequests);
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>(initialReturnRequests);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(initialFeedbacks);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);

  const pushNotification = (userId: string, message: string) => {
    const newNotif: NotificationItem = {
      id: `n-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      userId,
      message,
      timestamp: 'Just now',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // --- Activity 5: Login & Manage Account ---
  const login = (email: string, password: string) => {
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!found) {
      return { success: false, message: 'Invalid email or password. Please try again.' };
    }
    setCurrentUser(found);
    return { success: true };
  };

  const signUp = (name: string, email: string, password: string, role: Role, address?: string) => {
    if (!name || !email.includes('@') || password.length < 3) {
      return { success: false, message: 'Invalid account data. Ensure valid email and password (min 3 chars).' };
    }
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, message: 'Account already exists with this email.' };
    }
    const newUser: User = {
      id: `u-${Date.now()}`,
      name,
      email,
      password,
      role,
      address: role === 'Customer' ? address || 'Cairo, Egypt' : undefined,
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    pushNotification(newUser.id, `Welcome ${name}! Your ${role} account has been created.`);
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    setCart([]);
  };

  const updateProfile = (name: string, address: string) => {
    if (!currentUser) return;
    const updated = { ...currentUser, name, address };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    pushNotification(currentUser.id, 'Profile details updated successfully.');
  };

  const markNotificationsRead = () => {
    if (!currentUser) return;
    setNotifications((prev) =>
      prev.map((n) => (n.userId === currentUser.id ? { ...n, read: true } : n))
    );
  };

  // --- Cart Management ---
  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  // --- Activity 1: Place Order & PaymentSystem ---
  const placeOrder = (paymentMethod: string, simulateFailure = false) => {
    if (!currentUser || cart.length === 0) {
      return { success: false, message: 'Cart is empty.' };
    }
    // Check payment method validity
    if (!paymentMethod || paymentMethod === 'invalid') {
      return { success: false, message: 'Invalid payment method selected. Please choose a valid method.' };
    }
    // Process payment (simulate failure path from Activity 1)
    if (simulateFailure) {
      return { success: false, message: 'Payment failed! Gateway declined transaction. Retry payment or cancel order.' };
    }

    const orderItems: OrderItem[] = cart.map((c) => ({
      productId: c.product.id,
      productName: c.product.name,
      quantity: c.quantity,
      unitPrice: c.product.price,
    }));

    const total = orderItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const newOrderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: newOrderId,
      customerId: currentUser.id,
      customerName: currentUser.name,
      items: orderItems,
      total,
      date: new Date().toISOString().split('T')[0],
      status: 'Processing',
      shippingAddress: currentUser.address || 'Default Address',
    };

    // Save order details & reduce stock
    setOrders((prev) => [newOrder, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const bought = cart.find((c) => c.product.id === p.id);
        return bought ? { ...p, stock: Math.max(0, p.stock - bought.quantity) } : p;
      })
    );
    clearCart();

    // Fork: Send order notification & Notify workshop
    pushNotification(currentUser.id, `Order ${newOrderId} placed successfully! Total: $${total}`);
    const workshops = users.filter((u) => u.role === 'Workshop');
    workshops.forEach((w) =>
      pushNotification(w.id, `New Order ${newOrderId} received from ${currentUser.name} - Ready for shipping prep.`)
    );

    return { success: true, message: 'Order placed & payment processed!', orderId: newOrderId };
  };

  // --- Workshop: Manage Shipping ---
  const updateShipping = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          pushNotification(o.customerId, `Shipping Update: Order ${orderId} is now "${status}".`);
          return { ...o, status };
        }
        return o;
      })
    );
  };

  // --- Activity 2: Request Return/Refund ---
  const requestReturn = (orderId: string, reason: string) => {
    if (!currentUser) return { success: false, message: 'Not logged in.' };
    const order = orders.find((o) => o.id === orderId);
    if (!order) return { success: false, message: 'Order not found.' };

    // Assess refund eligibility (e.g. within 14 days)
    const orderDate = new Date(order.date);
    const diffDays = Math.floor((Date.now() - orderDate.getTime()) / (1000 * 60 * 60 * 24));
    const isEligible = diffDays <= 14 && order.status === 'Delivered';

    const newReturn: ReturnRequest = {
      id: `RET-${Math.floor(100 + Math.random() * 900)}`,
      orderId,
      customerId: currentUser.id,
      customerName: currentUser.name,
      reason,
      status: isEligible ? 'Pending' : 'Rejected',
      orderDate: order.date,
    };

    setReturnRequests((prev) => [newReturn, ...prev]);

    if (!isEligible) {
      pushNotification(
        currentUser.id,
        `Return Request ${newReturn.id} for ${orderId} was automatically rejected (Ineligible: must be Delivered & within 14 days).`
      );
      return { success: false, message: 'Order is not eligible for return (must be Delivered within 14 days).' };
    }

    const workshops = users.filter((u) => u.role === 'Workshop');
    workshops.forEach((w) =>
      pushNotification(w.id, `New Return/Refund request ${newReturn.id} submitted for Order ${orderId}.`)
    );
    return { success: true, message: 'Return request submitted and eligible for review.' };
  };

  const processReturnRequest = (returnId: string, approve: boolean) => {
    setReturnRequests((prev) =>
      prev.map((req) => {
        if (req.id === returnId) {
          const newStatus = approve ? 'Completed' : 'Rejected';
          if (approve) {
            setOrders((ords) =>
              ords.map((o) => (o.id === req.orderId ? { ...o, status: 'Refunded' } : o))
            );
            pushNotification(
              req.customerId,
              `Return ${returnId} Approved! Refund processed and Order ${req.orderId} marked as Refunded.`
            );
          } else {
            pushNotification(req.customerId, `Return Request ${returnId} was rejected after review.`);
          }
          return { ...req, status: newStatus };
        }
        return req;
      })
    );
  };

  // --- Activity 3: Repair Quote Workflow ---
  const requestRepair = (item: string, description: string) => {
    if (!currentUser) return;
    const newReq: RepairRequest = {
      id: `REP-${Math.floor(100 + Math.random() * 900)}`,
      customerId: currentUser.id,
      customerName: currentUser.name,
      item,
      description,
      status: 'Pending',
    };
    setRepairRequests((prev) => [newReq, ...prev]);
    users
      .filter((u) => u.role === 'Workshop')
      .forEach((w) => pushNotification(w.id, `New Repair Quote Request (${newReq.id}) for "${item}".`));
  };

  const submitQuote = (repairId: string, price: number, days: number, notes?: string) => {
    setRepairRequests((prev) =>
      prev.map((r) => {
        if (r.id === repairId) {
          pushNotification(
            r.customerId,
            `Workshop submitted a quote for ${r.item} (${repairId}): $${price} in ${days} days.`
          );
          return { ...r, status: 'Quoted', quote: { price, days, notes } };
        }
        return r;
      })
    );
  };

  const answerQuote = (repairId: string, accept: boolean) => {
    setRepairRequests((prev) =>
      prev.map((r) => {
        if (r.id === repairId) {
          const nextStatus = accept ? 'Accepted' : 'Cancelled';
          users
            .filter((u) => u.role === 'Workshop')
            .forEach((w) =>
              pushNotification(
                w.id,
                accept
                  ? `Customer accepted & paid quote for ${repairId}! Ready to hire artisan.`
                  : `Customer declined quote for ${repairId}. Request cancelled.`
              )
            );
          return { ...r, status: nextStatus };
        }
        return r;
      })
    );
  };

  const hireArtisanAndComplete = (repairId: string, artisanName: string, markCompleted: boolean) => {
    setRepairRequests((prev) =>
      prev.map((r) => {
        if (r.id === repairId) {
          const nextStatus = markCompleted ? 'Completed' : 'InProgress';
          if (markCompleted) {
            pushNotification(
              r.customerId,
              `Good news! Your repair project "${r.item}" (${repairId}) has been completed by ${artisanName || r.artisanHired}.`
            );
          } else {
            pushNotification(
              r.customerId,
              `Artisan ${artisanName} has been assigned to your repair "${r.item}" (${repairId}).`
            );
          }
          return {
            ...r,
            artisanHired: artisanName || r.artisanHired,
            status: nextStatus,
          };
        }
        return r;
      })
    );
  };

  // --- Activity 4: Feedback & Support Team ---
  const submitFeedback = (orderId: string, rating: number, comment: string) => {
    if (!currentUser) return;
    const newFb: Feedback = {
      id: `FB-${Date.now()}`,
      customerId: currentUser.id,
      customerName: currentUser.name,
      orderId,
      rating,
      comment,
      visible: true,
      date: new Date().toISOString().split('T')[0],
    };
    setFeedbacks((prev) => [newFb, ...prev]);
    users
      .filter((u) => u.role === 'SupportTeam')
      .forEach((s) => pushNotification(s.id, `New customer feedback submitted by ${currentUser.name}.`));
  };

  const toggleFeedbackVisibility = (feedbackId: string) => {
    setFeedbacks((prev) =>
      prev.map((f) => (f.id === feedbackId ? { ...f, visible: !f.visible } : f))
    );
  };

  const addListing = (product: Omit<Product, 'id'>) => {
    const newProd: Product = { ...product, id: `p-${Date.now()}` };
    setProducts((prev) => [newProd, ...prev]);
  };

  const updateListing = (productId: string, price: number, stock: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, price, stock } : p))
    );
  };

  return (
    <SystemContext.Provider
      value={{
        currentUser, users, products, cart, orders,
        repairRequests, returnRequests, feedbacks, notifications,
        login, signUp, logout, updateProfile, markNotificationsRead,
        addToCart, removeFromCart, clearCart, placeOrder,
        updateShipping, requestReturn, processReturnRequest,
        requestRepair, submitQuote, answerQuote, hireArtisanAndComplete,
        submitFeedback, toggleFeedbackVisibility, addListing, updateListing,
      }}
    >
      {children}
    </SystemContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSystem = () => {
  const ctx = useContext(SystemContext);
  if (!ctx) throw new Error('useSystem must be used inside SystemProvider');
  return ctx;
};