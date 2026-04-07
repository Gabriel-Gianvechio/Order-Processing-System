const amqp = require('amqplib');

class RabbitMQPublisher {
  constructor(url) {
    this.url = url;
    this._connection = null;
    this._channel = null;
  }

  get channel() {
    return this._channel;
  }

  async connect() {
    this._connection = await amqp.connect(this.url);
    this._channel = await this._connection.createChannel();

    this._connection.on('error', (err) => {
      console.error('[Publisher] Connection error:', err.message);
      this._channel = null;
    });

    this._connection.on('close', () => {
      console.error('[Publisher] Connection closed. Reconnecting...');
      this._channel = null;
      this._reconnect();
    });

    console.log('[Publisher] Connected');
  }

  async _reconnect() {
    try {
      this._connection = await amqp.connect(this.url);
      this._channel = await this._connection.createChannel();
    } catch (err) {
      setTimeout(() => this._reconnect(), 5000);
    }
  }

  async publish(exchange, routingKey, payload) {
    if (!this._channel) throw new Error('Channel not available');

    const message = Buffer.from(JSON.stringify({
      eventType: 'PaymentRequestedEvent',
      aggregateId: payload.orderId,
      payload,
      publishedAt: new Date().toISOString(),
    }));

    this._channel.publish(exchange, routingKey, message, {
      persistent: true,
      contentType: 'application/json',
    });

    console.log('[Publisher] Sent →', exchange, routingKey);
  }
}

module.exports = { RabbitMQPublisher };
