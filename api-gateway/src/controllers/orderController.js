class OrderController {
  /** @param {import('../services/orderService').OrderService} service */
  constructor(service) {
    this._service = service;
  }

  async list(req, res) {
    const orders = await this._service.listAll();
    res.json({ data: orders });
  }

  async getById(req, res) {
    const order = await this._service.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ data: order });
  }

  async create(req, res) {
    const { error, value } = this._validate(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const order = await this._service.create(value);
    res.status(201).json({ data: order });
  }

  _validate(body) {
    const { customerId, items } = body ?? {};

    if (!customerId || typeof customerId !== 'string') {
      return { error: 'customerId is required and must be a string' };
    }

    if (!Array.isArray(items) || items.length === 0) {
      return { error: 'items must be a non-empty array' };
    }

    for (const item of items) {
      if (!item.productId || typeof item.quantity !== 'number' || item.quantity <= 0 || typeof item.price !== 'number') {
        return { error: 'each item must have productId, quantity (>0), and price' };
      }
    }

    return { value: { customerId, items } };
  }
}

module.exports = { OrderController };
