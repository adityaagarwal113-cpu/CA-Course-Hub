import { 
  Order, 
  OrderItem, 
  ProviderOrderForwardingRecord, 
  ItemFulfillmentStatus, 
  ProviderFulfillmentMethod 
} from '../../types';
import { DataService } from '../dataService';

export class OrderForwardingEngine {
  public static async forwardOrder(order: Order): Promise<ProviderOrderForwardingRecord[]> {
    const records: ProviderOrderForwardingRecord[] = [];
    const items = order.items || [];

    // Group order items by providerId
    const providerGroups: Record<string, OrderItem[]> = {};
    for (const item of items) {
      const pId = item.providerId || 'prov_unknown';
      if (!providerGroups[pId]) {
        providerGroups[pId] = [];
      }
      providerGroups[pId].push(item);
    }

    for (const [providerId, providerItems] of Object.entries(providerGroups)) {
      const config = DataService.getProviderConfig(providerId);
      const method: ProviderFulfillmentMethod = config?.fulfillmentMethod || 'MANUAL';
      const providerName = config?.providerName || providerItems[0]?.providerName || 'Provider Partner';

      for (const item of providerItems) {
        const forwardingId = `fwd_${order.orderId}_${item.productId}_${Date.now()}`;
        let status: ItemFulfillmentStatus = 'FORWARDED_TO_PROVIDER';
        let providerOrderId: string | undefined;
        let activationData: any = undefined;
        let notes = '';

        if (method === 'API') {
          // Simulate instant API forwarding
          providerOrderId = `EXT-${providerId.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
          status = 'KEY_GENERATED';
          activationData = {
            serialKey: `KEY-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
            accessUrl: `https://player.${providerId.replace('prov_', '')}.com/activate`,
            expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            instructions: 'Login to player portal and paste your unique activation key.'
          };
          notes = `API dispatch confirmed by ${providerName} endpoint.`;
        } else if (method === 'PROVIDER_DASHBOARD') {
          status = 'FORWARDED_TO_PROVIDER';
          notes = `Order posted to ${providerName} partner portal queue.`;
        } else if (method === 'EMAIL') {
          status = 'FORWARDED_TO_PROVIDER';
          notes = `Notification dispatched to ${config?.notificationEmail || 'provider email'}.`;
        } else {
          status = 'PENDING_DISPATCH';
          notes = 'Manual admin forwarding queued.';
        }

        const forwardingRecord: ProviderOrderForwardingRecord = {
          forwardingId,
          orderId: order.orderId,
          itemId: item.productId,
          providerId,
          providerName,
          method,
          status,
          sentAt: new Date().toISOString(),
          sentBy: 'System Auto-Forwarding',
          acknowledgedAt: method === 'API' ? new Date().toISOString() : undefined,
          providerOrderId,
          activationData,
          notes
        };

        DataService.saveForwardingRecord(forwardingRecord);
        records.push(forwardingRecord);

        // Update item status in order
        DataService.updateOrderItemStatus(order.orderId, item.productId, status, activationData);
      }
    }

    return records;
  }
}
