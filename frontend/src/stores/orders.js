import { defineStore } from 'pinia';
import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3003';

export const useOrderStore = defineStore('orders', {
  state: () => ({
    orders: [],
    loading: false,
    connected: false,
  }),

  actions: {
    async fetchOrders() {
      this.loading = true;
      try {
        const res = await fetch(`${API_URL}/api/orders`);
        const data = await res.json();
        this.orders = data.data || data;
      } catch (err) {
        console.error('Failed to fetch orders:', err);
      } finally {
        this.loading = false;
      }
    },

    async createOrder() {
      this.loading = true;
      try {
        const res = await fetch(`${API_URL}/api/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerId: 'customer-001',
            items: [
              { productId: 'prod-1', name: 'Product A', quantity: 2, price: 29.90 },
              { productId: 'prod-2', name: 'Product B', quantity: 1, price: 54.00 },
            ],
          }),
        });
        const data = await res.json();
        const order = data.data || data;
        this.orders.unshift(order);
        return order;
      } catch (err) {
        console.error('Failed to create order:', err);
        throw err;
      } finally {
        this.loading = false;
      }
    },

    connectWebSocket() {
      const socket = io(WS_URL, { transports: ['websocket'] });

      socket.on('connect', () => {
        this.connected = true;
        console.log('[WS] Connected');
      });

      socket.on('disconnect', () => {
        this.connected = false;
        console.log('[WS] Disconnected');
      });

      socket.on('OrderCreatedEvent', (payload) => {
        // payload é o objeto order completo (vem de event.payload no RabbitMQ)
        const id = payload?.id;
        if (id && !this.orders.find((o) => o.id === id)) {
          this.orders.unshift(payload);
        }
      });

      socket.on('PaymentApprovedEvent', (payload) => {
        // payload é { orderId, status, processedAt }
        const order = this.orders.find((o) => o.id === payload?.orderId);
        if (order) {
          order.status = 'PAID';
        }
      });
    },
  },
});
