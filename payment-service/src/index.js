const { PaymentConsumer } = require('./consumer');
const { RabbitMQPublisher } = require('./publisher');
const PaymentSimulator = require('./simulator');

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';

const PAYMENT_EXCHANGE = 'payments';
const PAYMENT_REQUESTED_QUEUE = 'payment.requested.queue';
const PAYMENT_REQUESTED_KEY = 'payment.requested';

async function start() {
  const publisher = new RabbitMQPublisher(RABBITMQ_URL);
  const simulator = new PaymentSimulator();

  const consumer = new PaymentConsumer(RABBITMQ_URL, publisher, simulator);
  await consumer.start(PAYMENT_EXCHANGE, PAYMENT_REQUESTED_QUEUE, PAYMENT_REQUESTED_KEY);

  console.log('[PaymentService] Listening on queue:', PAYMENT_REQUESTED_QUEUE);
}

start().catch((err) => {
  console.error('[PaymentService] Failed to start:', err.message);
  process.exit(1);
});
