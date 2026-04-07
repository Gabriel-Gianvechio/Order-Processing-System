const amqp = require('amqplib');

class EventConsumer {
  constructor(url, onEvent) {
    this.url = url;
    this.onEvent = onEvent;
    this._connection = null;
    this._channel = null;
  }

  async start(eventQueues) {
    this._connection = await amqp.connect(this.url);
    this._channel = await this._connection.createChannel();

    for (const { exchange, queue, key } of eventQueues) {
      await this._channel.assertExchange(exchange, 'topic', { durable: true });
      await this._channel.assertQueue(queue, { durable: true });
      await this._channel.bindQueue(queue, exchange, key);

      await this._channel.consume(queue, async (msg) => {
        if (!msg) return;

        const content = msg.content.toString();
        console.log(`[Consumer][${queue}]`, content.substring(0, 250));

        try {
          const event = JSON.parse(content);
          const eventType = event.eventType || key;
          this.onEvent(eventType, event.payload);
          this._channel.ack(msg);
        } catch (err) {
          console.error(`[Consumer][${queue}] Error:`, err.message);
          this._channel.nack(msg, false, false);
        }
      }, { noAck: false });
    }

    console.log('[Consumer] Listening for events');
  }
}

module.exports = { EventConsumer };
