const amqp = require('amqplib');
const config = require('../config');

class RabbitMQPublisher {
  constructor() {
    this._connection = null;
    this._channel = null;
  }

  get isConnected() {
    return this._channel !== null;
  }

  async connect() {
    this._connection = await amqp.connect(config.rabbitmq.url);
    this._channel = await this._connection.createChannel();

    for (const { exchange, routingKey } of config.rabbitmq.exchanges) {
      this._channel.assertExchange(exchange, 'topic', { durable: true });
    }

    this._connection.on('error', (err) => {
      console.error('[RabbitMQ] Connection error:', err.message);
      this._channel = null;
    });

    this._connection.on('close', () => {
      console.error('[RabbitMQ] Connection closed. Attempting reconnect...');
      this._channel = null;
      this._reconnect();
    });

    console.log('[RabbitMQ] Connected');
  }

  async _reconnect() {
    try {
      await this.connect();
    } catch (err) {
      console.error('[RabbitMQ] Reconnect failed, retrying in 5s:', err.message);
      setTimeout(() => this._reconnect(), 5000);
    }
  }

  async publish(exchange, routingKey, payload) {
    if (!this._channel) {
      throw new Error('RabbitMQ channel not available');
    }

    const message = Buffer.from(JSON.stringify(payload));
    const ok = this._channel.publish(exchange, routingKey, message, {
      persistent: true,
      contentType: 'application/json',
      headers: { createdAt: new Date().toISOString() },
    });

    if (!ok) {
      console.warn('[RabbitMQ] Channel backlog for', routingKey);
    }

    return true;
  }

  async close() {
    if (this._channel) await this._channel.close();
    if (this._connection) await this._connection.close();
    console.log('[RabbitMQ] Connection closed');
  }
}

module.exports = { RabbitMQPublisher };
