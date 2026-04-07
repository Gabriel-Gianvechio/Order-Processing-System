<template>
  <div class="app">
    <header>
      <h1>Order Processing System</h1>
      <span :class="['status', connected ? 'online' : 'offline']">
        {{ connected ? 'Online' : 'Offline' }}
      </span>
    </header>

    <main>
      <div class="toolbar">
        <button :disabled="loading" @click="handleCreateOrder">
          <span v-if="loading">Criando...</span>
          <span v-else>+ Novo Pedido</span>
        </button>
      </div>

      <div v-if="orders.length === 0 && !loading" class="empty">
        Nenhum pedido criado ainda. Clique em "Novo Pedido" para come&ccedil;ar.
      </div>

      <table v-else class="orders">
        <thead>
          <tr>
            <th>ID</th>
            <th>Itens</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in orders" :key="order.id">
            <td class="mono">{{ order.id }}</td>
            <td>{{ order.items?.length }} item(ns)</td>
            <td>R$ {{ order.total?.toFixed(2) }}</td>
            <td>
              <span :class="['badge', order.status?.toLowerCase()]">{{ order.status || 'PENDING' }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </main>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue';
import { useOrderStore } from '../stores/orders';

const store = useOrderStore();

const orders = computed(() => store.orders);
const loading = computed(() => store.loading);
const connected = computed(() => store.connected);

async function handleCreateOrder() {
  try {
    await store.createOrder();
    alert('Pedido criado com sucesso!');
  } catch {
    alert('Erro ao criar pedido.');
  }
}

onMounted(() => {
  store.fetchOrders();
  store.connectWebSocket();
});
</script>

<style scoped>
.app {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.status {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
}
.status.online { background: #d4edda; color: #155724; }
.status.offline { background: #f8d7da; color: #721c24; }

.toolbar {
  margin-bottom: 24px;
}

button {
  background: #1976d2;
  color: #fff;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 15px;
  cursor: pointer;
}
button:disabled { opacity: 0.6; cursor: wait; }

.empty {
  text-align: center;
  padding: 48px;
  color: #888;
  background: #f0f0f0;
  border-radius: 8px;
}

.orders {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.orders th, .orders td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #eee;
}
.orders th {
  background: #f9f9f9;
  font-size: 13px;
  text-transform: uppercase;
  color: #666;
}
.mono {
  font-family: monospace;
  font-size: 13px;
}

.badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
}
.badge.pending { background: #999; }
.badge.paid { background: #28a745; }
.badge.processing { background: #007bff; }
.badge.cancelled { background: #dc3545; }
</style>
