class PaymentSimulator {
  /**
   * Simulates payment processing with a 2s delay.
   * @param {{ orderId: string, amount: number, customerId: string }} payload
   * @returns {{ status: 'approved'|'rejected', processedAt: string }}
   */
  async process(payload) {
    console.log(`[Simulator] Processing payment for order ${payload.orderId}, amount: ${payload.amount}`);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Always approve in simulation
    return {
      status: 'approved',
      processedAt: new Date().toISOString(),
    };
  }
}

module.exports = PaymentSimulator;
