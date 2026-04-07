const express = require('express');
const cors = require('cors');
const config = require('./config');
const { RabbitMQPublisher } = require('./publisher/rabbitmq');
const { OrderService } = require('./services/orderService');
const { OrderController } = require('./controllers/orderController');
const { buildRoutes: buildOrderRoutes } = require('./routes/orders');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'api-gateway',
    timestamp: new Date().toISOString(),
  });
});

async function start() {
  const publisher = new RabbitMQPublisher();
  await publisher.connect();

  const orderService = new OrderService(publisher);
  const orderController = new OrderController(orderService);
  const orderRoutes = buildOrderRoutes(orderController);

  app.use('/api/orders', orderRoutes);
  app.use(errorHandler);

  app.listen(config.port, () => {
    console.log(`[API Gateway] Running on port ${config.port} (${config.env})`);
  });

  process.on('SIGTERM', async () => {
    console.log('[API Gateway] SIGTERM received, shutting down...');
    await publisher.close();
    process.exit(0);
  });
}

start().catch((err) => {
  console.error('[API Gateway] Failed to start:', err.message);
  process.exit(1);
});
