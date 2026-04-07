const QUEUES = {
  ORDER_CREATED: 'order.created',
  ORDER_UPDATED: 'order.updated',
  PAYMENT_PROCESS: 'payment.process',
  PAYMENT_COMPLETED: 'payment.completed',
  NOTIFICATION_SEND: 'notification.send',
};

const EXCHANGES = {
  ORDER: 'orders',
  PAYMENT: 'payments',
  NOTIFICATION: 'notifications',
};

const ROUTING_KEYS = {
  ORDER_CREATED: 'order.created',
  ORDER_UPDATED: 'order.updated',
  PAYMENT_REQUESTED: 'payment.requested',
  PAYMENT_APPROVED: 'payment.approved',
  PAYMENT_REJECTED: 'payment.rejected',
};

module.exports = { QUEUES, EXCHANGES, ROUTING_KEYS };
