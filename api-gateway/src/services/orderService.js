
/**
 * @typedef {Object} Order
 * @property {string} id
 * @property {string} customerId
 * @property {any[]} items
 * @property {number} total
 * @property {string} status
 * @property {string} createdAt
 * @property {string} updatedAt
 */

const orders = new Map();

class OrderService {
  /**
   * @param {{ publish: Function }} publisher
   */
  constructor(publisher) {
    this._publisher = publisher;
  }

  /** @returns {Order[]} */
  async listAll() {
    return Array.from(orders.values());
  }

  /**
   * @param {string} id
   * @returns {Order|undefined}
   */
  async findById(id) {
    return orders.get(id);
  }

  /**
   * @param {{ customerId: string, items: Array<{ productId: string, name: string, quantity: number, price: number }> }} input
   * @returns {Promise<Order>}
   */
  async create(input) {
    const now = new Date().toISOString();
    const total = input.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      customerId: input.customerId,
      items: input.items,
      total,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    };

    orders.set(order.id, order);

    await this._publisher.publish('orders', 'order.created', {
      eventType: 'OrderCreatedEvent',
      aggregateId: order.id,
      payload: order,
    });

    return order;
  }
}

module.exports = { OrderService };
