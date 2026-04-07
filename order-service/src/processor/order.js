class OrderProcessor {
  constructor(publisher) {
    this._publisher = publisher;
  }

  async handle(event) {

    console.log('[OrderProcessor] Processing:', event.eventType);
    console.log('[OrderProcessor] Order ID:', event.payload?.id);

    // Validate order data
    const order = event.payload;
    if (!order.id || !order.customerId) {
      console.error('[OrderProcessor] Invalid order data, missing id or customerId');
      return;
    }

    console.log('[OrderProcessor] Order validated — items:', order.items?.length ?? 0, 'total:', order.total);

    // Request payment
    const paymentPayload = {
      orderId: order.id,
      customerId: order.customerId,
      amount: order.total,
    };

    await this._publisher.publish('payments', 'payment.requested', {
      orderId: order.id,
      customerId: order.customerId,
      amount: order.total,
    });

    console.log(`[OrderProcessor] PaymentRequested published for order ${order.id}`);
  }
}

module.exports = OrderProcessor;
