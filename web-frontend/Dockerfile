FROM node:24-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

ARG VITE_OTEL_TRACES_ENDPOINT
ARG VITE_OTEL_SERVICE_NAME
ARG VITE_API_URL
ENV VITE_OTEL_TRACES_ENDPOINT=$VITE_OTEL_TRACES_ENDPOINT
ENV VITE_OTEL_SERVICE_NAME=$VITE_OTEL_SERVICE_NAME
ENV VITE_API_URL=$VITE_API_URL

COPY . .
RUN npm run build

FROM node:24-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/.output ./.output
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]