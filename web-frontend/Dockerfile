FROM node:24-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY habby1337-common-0.0.1.tgz ./
RUN npm ci

ARG VITE_EDGE_API_URL
ENV VITE_EDGE_API_URL=$VITE_EDGE_API_URL

COPY . .
RUN npm run build

FROM nginx:alpine AS runner

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]