FROM node:22-alpine

WORKDIR /app

COPY api-gateway/package.json ./

RUN npm install --omit=dev

COPY api-gateway ./

EXPOSE 3000

CMD ["node", "src/index.js"]
