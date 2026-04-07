const { createServer } = require('http');
const { Server } = require('socket.io');
const { EventConsumer } = require('./consumer');

const PORT = process.env.PORT || 3003;
const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';

const eventQueues = [
  { exchange: 'orders',      queue: 'notification.order.created',     key: 'order.created' },
  { exchange: 'payments',    queue: 'notification.payment.approved',  key: 'payment.approved' },
];

async function start() {
  const httpServer = createServer();
  const io = new Server(httpServer, {
    cors: { origin: '*' },
  });

  const broadcast = (event, data) => {
    console.log('[Broadcast]', event, JSON.stringify(data).substring(0, 200));
    io.emit(event, data);
  };

  const consumer = new EventConsumer(RABBITMQ_URL, broadcast);
  await consumer.start(eventQueues);

  io.on('connection', (socket) => {
    console.log('[WebSocket] Client connected:', socket.id);
    socket.on('disconnect', () => {
      console.log('[WebSocket] Client disconnected:', socket.id);
    });
  });

  httpServer.listen(PORT, () => {
    console.log(`[NotificationService] Listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('[NotificationService] Failed to start:', err.message);
  process.exit(1);
});
