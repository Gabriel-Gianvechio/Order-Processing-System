const amqp = require('amqplib');

class RabbitMQConsumer {
  constructor(url) {
    this.url = url;
    this._connection = null;
    this._channel = null;
  }

  async connect() {
    this._connection = await amqp.connect(this.url);
    this._channel = await this._connection.createChannel();

    this._connection.on('error', (err) => {
      console.error('[RabbitMQ] Connection error:', err.message);
      this._channel = null;
    });

    this._connection.on('close', () => {
      console.error('[RabbitMQ] Connection closed. Reconnecting...');
      this._channel = null;
      this._reconnect();
    });

    console.log('[RabbitMQ] Connected to', this.url);
  }

  async _reconnect() {
    try {
      await this.connect();
    } catch (err) {
      console.error('[RabbitMQ] Reconnect failed, retrying in 5s:', err.message);
      setTimeout(() => this._reconnect(), 5000);
    }
  }

  async assertExchange(name, type, options) {
    return this._channel.assertExchange(name, type, options);
  }

  async assertQueue(queue, options) {
    return this._channel.assertQueue(queue, options);
  }

  async bindQueue(queue, exchange, pattern) {
    return this._channel.bindQueue(queue, exchange, pattern);
  }

  async consume(queue, handler) {
    await this._channel.consume(queue, async (msg) => {
      if (!msg) return;

      const content = msg.content.toString();
      console.log(`[${queue}] Received:`, content.substring(0, 250));

      try {
        const event = JSON.parse(content);
        await handler(event);
        this._channel.ack(msg);
        console.log(`[${queue}] Ack`);
      } catch (err) {
        console.error(`[${queue}] Error:`, err.message);
        this._channel.nack(msg, false, false);
      }
    }, { noAck: false });
  }
}

module.exports = { RabbitMQConsumer };
