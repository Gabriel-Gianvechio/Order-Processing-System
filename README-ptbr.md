# Order Processing System

Sistema de processamento de pedidos baseado em microserviços com comunicação assíncrona via RabbitMQ e atualizações em tempo real por WebSocket.

![Stack](https://img.shields.io/badge/Node.js-Express-brightgreen) ![Vue](https://img.shields.io/badge/Frontend-Vue%203-brightgreen) ![RabbitMQ](https://img.shields.io/badge/Broker-RabbitMQ-orange) ![Docker](https://img.shields.io/badge/Container-Docker-blue) ![License](https://img.shields.io/badge/License-MIT-yellow)

## Arquitetura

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

### Serviços

| Serviço | Porta | Descrição |
|---|---|---|
| **API Gateway** | 3000 | Express — recebe pedidos via HTTP e publica eventos |
| **Order Service** | 3001 | Worker — consome `order.created`, valida e solicita pagamento |
| **Payment Service** | 3002 | Worker — simula processamento de pagamento (2s) |
| **Notification Service** | 3003 | WebSocket (Socket.IO) — push de eventos para o frontend |
| **Frontend** | 9000 | Vue 3 + Vite + Pinia — cria pedidos e acompanha em tempo real |
| **RabbitMQ** | 5672 / 15672 | Message broker com painel de gerenciamento |

### Tecnologias

- **Backend:** Node.js, Express, amqplib
- **Frontend:** Vue 3, Vite, Pinia, Socket.IO Client
- **Messaging:** RabbitMQ (AMQP)
- **Real-time:** Socket.IO
- **Containerização:** Docker & Docker Compose

## Fluxo de Processamento

1. Cliente faz `POST /api/orders` no **API Gateway**
2. Gateway cria o pedido e publica `order.created` no RabbitMQ
3. **Order Service** consome o evento, valida e publica `payment.requested`
4. **Payment Service** processa o pagamento (simulação de 2s) e publica `payment.approved`
5. **Notification Service** consome todos os eventos e envia via WebSocket
6. **Frontend** recebe a atualização em tempo real e exibe o novo status

## Pré-requisitos

- [Docker](https://www.docker.com/) e [Docker Compose](https://docs.docker.com/compose/)
- Node.js 22+ (para desenvolvimento local sem Docker)

## Início Rápido

### Docker (recomendado)

```bash
# Clone o repositório
git clone <repository-url>
cd projeto-teste

# Subir todos os serviços
docker compose up --build -d

# Verificar logs
docker compose logs -f api-gateway
```

### Desenvolvimento Local

```bash
# Instalar dependências do monorepo
npm install

# Iniciar infraestrutura (RabbitMQ)
npm run dev:infra

# Rodar serviços individualmente (terminais separados)
cd api-gateway && npm install && npm run dev
cd order-service && npm install && npm run dev
cd payment-service && npm install && npm run dev
cd notification-service && npm install && npm run dev
cd frontend && npm install && npm run dev
```

## Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/orders` | Criar um novo pedido |
| `GET` | `/api/orders` | Listar todos os pedidos |
| `GET` | `/health` | Health check do gateway |

### Exemplo de Uso

```bash
# Criar pedido
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cust-1",
    "items": [
      { "productId": "prod-1", "name": "Product A", "quantity": 2, "price": 29.90 }
    ]
  }'

# Listar pedidos
curl http://localhost:3000/api/orders
```

## Acessando os Serviços

| Serviço | URL |
|---|---|
| Frontend | http://localhost:9000 |
| API Gateway | http://localhost:3000 |
| RabbitMQ Management | http://localhost:15672 (guest/guest) |
| Notification WS | ws://localhost:3003 |

## Scripts Disponíveis

```bash
npm run dev           # Sobe tudo com Docker Compose em background
npm run dev:services  # Sobe apenas os serviços da aplicação
npm run dev:infra     # Sobe apenas o RabbitMQ
npm run build         # Build de todos os workspaces
npm run test          # Executa testes
npm run lint          # Lint de todos os workspaces
npm run clean         # Derruba e remove volumes do Docker Compose
```

## Estrutura do Projeto

```
projeto-teste/
├── api-gateway/          # Gateway HTTP (Express)
├── order-service/        # Processamento de pedidos
├── payment-service/      # Simulação de pagamento
├── notification-service/ # WebSocket para tempo real
├── frontend/             # UI (Vue 3 + Vite + Pinia)
├── shared/               # Módulos compartilhados (filas, tipos)
├── docker-compose.yml    # Orquestração de containers
└── package.json          # Root workspace (npm)
```

## Licença

MIT
