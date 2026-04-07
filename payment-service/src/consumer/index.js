const amqp = require('amqplib');

class PaymentConsumer {
  constructor(url, publisher, simulator) {
    this.url = url;
    this._connection = null;
    this._channel = null;
    this._publisher = publisher;
    this._simulator = simulator;
  }

  async start(exchange, queue, routingKey) {
    this._connection = await amqp.connect(this.url);
    this._channel = await this._connection.createChannel();

    await this._publisher.connect();

    await this._channel.assertExchange(exchange, 'topic', { durable: true });
    await this._channel.assertQueue(queue, { durable: true });
    await this._channel.bindQueue(queue, exchange, routingKey);

    await this._channel.consume(queue, async (msg) => {
      if (!msg) return;

      const content = msg.content.toString();
      console.log('[Consumer] Received:', content);

      try {
        const event = JSON.parse(content);
        const payment = event.payload;

        // Simulate payment processing (2s delay)
        const result = await this._simulator.process(payment);
        console.log(`[Consumer] Payment ${result.status} for order ${payment.orderId}`);

        // Publish PaymentApproved event
        await this._publisher.publish('payments', 'payment.approved', {
          orderId: payment.orderId,
          status: result.status,
          processedAt: result.processedAt,
        });

        this._channel.ack(msg);
        console.log('[Consumer] Ack, event published');
      } catch (err) {
        console.error('[Consumer] Error:', err.message);
        this._channel.nack(msg, false, false);
      }
    }, { noAck: false });

    console.log('[RabbitMQ] Connected to', this.url);
  }
}

module.exports = { PaymentConsumer };
