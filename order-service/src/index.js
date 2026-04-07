const { RabbitMQConsumer } = require('./consumer/rabbitmq');
const { RabbitMQPublisher } = require('./publisher/rabbitmq');
const OrderProcessor = require('./processor/order');

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';

const EXCHANGE = 'orders';
const ORDER_CREATED_QUEUE = 'order.created.queue';
const ORDER_CREATED_KEY = 'order.created';

async function start() {
  const consumer = new RabbitMQConsumer(RABBITMQ_URL);
  const publisher = new RabbitMQPublisher(RABBITMQ_URL);

  await consumer.connect();
  await publisher.connect();

  await consumer.assertExchange(EXCHANGE, 'topic', { durable: true });

  await consumer.assertQueue(ORDER_CREATED_QUEUE, { durable: true });
  await consumer.bindQueue(ORDER_CREATED_QUEUE, EXCHANGE, ORDER_CREATED_KEY);

  const processor = new OrderProcessor(publisher);

  await consumer.consume(ORDER_CREATED_QUEUE, async (event) => {
    await processor.handle(event);
  });

  console.log('[OrderService] Listening on queue:', ORDER_CREATED_QUEUE);
}

start().catch((err) => {
  console.error('[OrderService] Failed to start:', err.message);
  process.exit(1);
});
