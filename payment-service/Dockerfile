FROM node:22-alpine

WORKDIR /app

COPY payment-service/package.json ./

RUN npm install --omit=dev

COPY payment-service ./

EXPOSE 3002

CMD ["node", "src/index.js"]
