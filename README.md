# Order Processing System

An order processing system built with microservices, featuring asynchronous communication via RabbitMQ and real-time updates over WebSocket.

![Stack](https://img.shields.io/badge/Node.js-Express-brightgreen) ![Vue](https://img.shields.io/badge/Frontend-Vue%203-brightgreen) ![RabbitMQ](https://img.shields.io/badge/Broker-RabbitMQ-orange) ![Docker](https://img.shields.io/badge/Container-Docker-blue) ![License](https://img.shields.io/badge/License-MIT-yellow)

## Architecture

```
                        POST /api/orders
        Client  ───>  API Gateway (:3000)
         |                    |
         |          Publish: order.created
         v                    v
    WebSocket           RabbitMQ
    (:3003)           amqp://:5672
         ^              /       \
         |             v         v
         |     OrderService   PaymentService
         |       (:3001)       (:3002)
         |             |         |
         |     Publish: payment.requested
         |                    |
         |          PaymentApprovedEvent
         +──────────────────────/
```

### Services

| Service | Port | Description |
|---|---|---|
| **API Gateway** | 3000 | Express — receives orders via HTTP and publishes events |
| **Order Service** | 3001 | Worker — consumes `order.created`, validates and requests payment |
| **Payment Service** | 3002 | Worker — simulates payment processing (2s delay) |
| **Notification Service** | 3003 | WebSocket (Socket.IO) — pushes events to the frontend |
| **Frontend** | 9000 | Vue 3 + Vite + Pinia — creates orders and tracks them in real time |
| **RabbitMQ** | 5672 / 15672 | Message broker with management UI |

### Tech Stack

- **Backend:** Node.js, Express, amqplib
- **Frontend:** Vue 3, Vite, Pinia, Socket.IO Client
- **Messaging:** RabbitMQ (AMQP)
- **Real-time:** Socket.IO
- **Containerization:** Docker & Docker Compose

## Processing Flow

1. Client sends `POST /api/orders` to the **API Gateway**
2. Gateway creates the order and publishes `order.created` to RabbitMQ
3. **Order Service** consumes the event, validates it, and publishes `payment.requested`
4. **Payment Service** processes the payment (2s simulation) and publishes `payment.approved`
5. **Notification Service** consumes all events and forwards them via WebSocket
6. **Frontend** receives the real-time update and displays the new order status

## Prerequisites

- [Docker](https://www.docker.com/) and [Docker Compose](https://docs.docker.com/compose/)
- Node.js 22+ (for local development without Docker)

## Quick Start

### Docker (recommended)

```bash
# Clone the repository
git clone <repository-url>
cd projeto-teste

# Start all services
docker compose up --build -d

# Check logs
docker compose logs -f api-gateway
```

### Local Development

```bash
# Install monorepo dependencies
npm install

# Start infrastructure (RabbitMQ)
npm run dev:infra

# Run services individually (separate terminals)
cd api-gateway && npm install && npm run dev
cd order-service && npm install && npm run dev
cd payment-service && npm install && npm run dev
cd notification-service && npm install && npm run dev
cd frontend && npm install && npm run dev
```

## API Endpoints

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/orders` | Create a new order |
| `GET` | `/api/orders` | List all orders |
| `GET` | `/health` | Gateway health check |

### Example Usage

```bash
# Create an order
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cust-1",
    "items": [
      { "productId": "prod-1", "name": "Product A", "quantity": 2, "price": 29.90 }
    ]
  }'

# List orders
curl http://localhost:3000/api/orders
```

## Accessing Services

| Service | URL |
|---|---|
| Frontend | http://localhost:9000 |
| API Gateway | http://localhost:3000 |
| RabbitMQ Management | http://localhost:15672 (guest/guest) |
| Notification WS | ws://localhost:3003 |

## Available Scripts

```bash
npm run dev           # Start everything with Docker Compose in background
npm run dev:services  # Start only application services
npm run dev:infra     # Start only RabbitMQ
npm run build         # Build all workspaces
npm run test          # Run tests
npm run lint          # Lint all workspaces
npm run clean         # Tear down and remove Docker Compose volumes
```

## Project Structure

```
projeto-teste/
├── api-gateway/          # HTTP Gateway (Express)
├── order-service/        # Order processing
├── payment-service/      # Payment simulation
├── notification-service/ # WebSocket for real-time updates
├── frontend/             # UI (Vue 3 + Vite + Pinia)
├── shared/               # Shared modules (queues, types)
├── docker-compose.yml    # Container orchestration
└── package.json          # Root workspace (npm)
```

## License

MIT
