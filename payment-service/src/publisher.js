const amqp = require('amqplib');

class RabbitMQPublisher {
  constructor(url) {
    this.url = url;
    this._connection = null;
    this._channel = null;
  }

  async connect() {
    this._connection = await amqp.connect(this.url);
    this._channel = await this._connection.createChannel();
    console.log('[Publisher] Connected');
  }

  async publish(exchange, routingKey, payload) {
    if (!this._channel) throw new Error('Channel not available');

    const message = Buffer.from(JSON.stringify({
      eventType: 'PaymentApprovedEvent',
      aggregateId: payload.orderId,
      payload,
      publishedAt: new Date().toISOString(),
    }));

    this._channel.publish(exchange, routingKey, message, {
      persistent: true,
      contentType: 'application/json',
    });
  }
}

module.exports = { RabbitMQPublisher };
