/** @type {string} */
const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';

/** @type {{ exchange: string, routingKey: string }[]} */
const EXCHANGES = [
  { exchange: 'orders', routingKey: 'order.created' },
  { exchange: 'payments', routingKey: 'payment.process' },
];

module.exports = {
  url: RABBITMQ_URL,
  exchanges: EXCHANGES,
};
