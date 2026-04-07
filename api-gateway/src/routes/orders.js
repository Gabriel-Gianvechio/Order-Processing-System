const express = require('express');
const { OrderController } = require('../controllers/orderController');

const router = express.Router();

/** @param {OrderController} controller */
function buildRoutes(controller) {
  router.get('/', (req, res) => controller.list(req, res));
  router.get('/:id', (req, res) => controller.getById(req, res));
  router.post('/', (req, res) => controller.create(req, res));
  return router;
}

module.exports = { buildRoutes };
