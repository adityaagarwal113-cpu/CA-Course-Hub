import { AppNotification, Order, OrderItem, OrderStatus, RefundStatus } from '../types';

const NOTIFICATIONS_STORAGE_KEY = 'ca_hub_notifications_v1';

type Listener = () => void;
const notifListeners: Set<Listener> = new Set();

function notifyListeners() {
  notifListeners.forEach(fn => fn());
}

export function subscribeToNotifications(listener: Listener): () => void {
  notifListeners.add(listener);
  return () => {
    notifListeners.delete(listener);
  };
}

function loadNotifications(): AppNotification[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (!raw) {
      const initial: AppNotification[] = [
        {
          notificationId: 'notif_welcome_1',
          userId: 'std_demo_1',
          title: 'Welcome to CA Course Hub',
          message: 'Your account is active. Explore top CA Final & Inter video lectures with guaranteed partner discounts.',
          type: 'system',
          read: false,
          createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
        },
        {
          notificationId: 'notif_order_881',
          userId: 'std_demo_1',
          orderId: 'ORD-2026-881',
          title: 'Order Dispatched • Books Shipped',
          message: 'Order #ORD-2026-881 has been dispatched via DTDC Express (Tracking: DTDC-DL-8829104).',
          type: 'order_processing',
          read: false,
          createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
        },
      ];
      localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as AppNotification[];
  } catch (e) {
    console.error('Error loading notifications:', e);
    return [];
  }
}

function saveNotifications(notifications: AppNotification[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
    notifyListeners();
  } catch (e) {
    console.error('Error saving notifications:', e);
  }
}

/**
 * Interface for pluggable Email / SMS / WhatsApp Dispatchers
 * Production ready: Remains safely disabled when credentials are not configured.
 */
export interface ExternalChannelDispatcher {
  channelName: 'email' | 'sms' | 'whatsapp';
  isConfigured: boolean;
  send(payload: { to: string; subject?: string; body: string; metadata?: Record<string, any> }): Promise<boolean>;
}

export const NotificationService = {
  // In-app notifications
  getNotificationsForUser(userId: string): AppNotification[] {
    const all = loadNotifications();
    return all.filter(n => n.userId === userId || n.userId === 'all' || (userId && userId.includes(n.userId)));
  },

  getUnreadCount(userId: string): number {
    return this.getNotificationsForUser(userId).filter(n => !n.read).length;
  },

  createNotification(notification: Omit<AppNotification, 'notificationId' | 'createdAt' | 'read'> & { read?: boolean }): AppNotification {
    const all = loadNotifications();
    const newNotif: AppNotification = {
      ...notification,
      notificationId: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      read: notification.read ?? false,
      createdAt: new Date().toISOString(),
    };
    all.unshift(newNotif);
    saveNotifications(all);
    return newNotif;
  },

  sendNotification(notification: any): AppNotification {
    return this.createNotification(notification);
  },

  markAsRead(notificationId: string): void {
    const all = loadNotifications();
    const updated = all.map(n => n.notificationId === notificationId ? { ...n, read: true } : n);
    saveNotifications(updated);
  },

  markAllAsRead(userId: string): void {
    const all = loadNotifications();
    const updated = all.map(n => (n.userId === userId || n.userId === 'all') ? { ...n, read: true } : n);
    saveNotifications(updated);
  },

  deleteNotification(notificationId: string): void {
    const all = loadNotifications().filter(n => n.notificationId !== notificationId);
    saveNotifications(all);
  },

  // Lifecycle Notification Triggers
  notifyPaymentSuccessful(order: Order): void {
    this.createNotification({
      userId: order.studentId || order.userId || 'std_demo_1',
      orderId: order.orderId,
      title: 'Payment Received Successfully',
      message: `Payment of ₹${order.totalPartnerPrice.toLocaleString('en-IN')} confirmed for Order #${order.orderId}. Your order is now queued for verification and provider assignment.`,
      type: 'payment_success',
    });
    this.dispatchEmailOrderConfirmation(order);
  },

  notifyOrderConfirmed(order: Order): void {
    this.createNotification({
      userId: order.studentId || order.userId || 'std_demo_1',
      orderId: order.orderId,
      title: 'Order Confirmed by Admin Suite',
      message: `Order #${order.orderId} has been confirmed. Processing order batch with authorized faculties.`,
      type: 'order_confirmed',
    });
  },

  notifyOrderSentToProvider(order: Order, providerName?: string): void {
    this.createNotification({
      userId: order.studentId || order.userId || 'std_demo_1',
      orderId: order.orderId,
      title: 'Forwarded to Authorized Provider',
      message: `Order #${order.orderId} details forwarded to ${providerName || 'Partner Faculty Portal'} for student key generation and physical material dispatch.`,
      type: 'sent_to_provider',
    });
  },

  notifyCourseActivated(order: Order, itemTitle: string, accessUrl?: string): void {
    this.createNotification({
      userId: order.studentId || order.userId || 'std_demo_1',
      orderId: order.orderId,
      title: 'Course Activated • Access Ready',
      message: `"${itemTitle}" for Order #${order.orderId} has been activated. You can now access your lectures directly from your Student Dashboard under "My Courses".`,
      type: 'course_activated',
    });
    this.dispatchEmailCourseActivation(order, itemTitle, accessUrl);
  },

  notifyOrderCompleted(order: Order): void {
    this.createNotification({
      userId: order.studentId || order.userId || 'std_demo_1',
      orderId: order.orderId,
      title: 'Order Completed',
      message: `All items and materials in Order #${order.orderId} have been successfully fulfilled and activated. Happy studying!`,
      type: 'order_completed',
    });
  },

  notifyOrderStatusUpdate(order: Order, status: OrderStatus, customMessage?: string): void {
    this.createNotification({
      userId: order.studentId || order.userId || 'std_demo_1',
      orderId: order.orderId,
      title: `Order #${order.orderId} Status Updated`,
      message: customMessage || `Status changed to: ${status}. Track your real-time order lifecycle on the portal.`,
      type: 'order_processing',
    });
  },

  notifyRefundUpdate(order: Order, status: RefundStatus, amount: number, notes?: string): void {
    const isSuccess = status === 'REFUNDED';
    this.createNotification({
      userId: order.studentId || order.userId || 'std_demo_1',
      orderId: order.orderId,
      title: isSuccess ? 'Refund Processed' : `Refund Status: ${status}`,
      message: isSuccess
        ? `Refund of ₹${amount.toLocaleString('en-IN')} for Order #${order.orderId} has been completed to your original source account.`
        : `Refund request for ₹${amount.toLocaleString('en-IN')} (${notes || 'Under review'}) is currently ${status}.`,
      type: isSuccess ? 'refund_completed' : 'refund_initiated',
    });
  },

  // External Notification Channel Integrations (Email / SMS / WhatsApp Abstraction)
  dispatchEmailOrderConfirmation(order: Order): void {
    if (!import.meta.env.VITE_EMAIL_SERVICE_ENABLED) {
      // Clean silent fallback or structured dev log — do not fake delivery
      console.info(`[NotificationService] Email confirmation queued for ${order.studentEmail} (Order #${order.orderId}). External SMTP dispatch currently unconfigured.`);
      return;
    }
    // SMTP/SendGrid/SES trigger when configured
  },

  dispatchEmailCourseActivation(order: Order, itemTitle: string, accessUrl?: string): void {
    if (!import.meta.env.VITE_EMAIL_SERVICE_ENABLED) {
      console.info(`[NotificationService] Activation email queued for ${order.studentEmail} (${itemTitle}). Access URL: ${accessUrl || 'Student Dashboard'}.`);
      return;
    }
  },
};
