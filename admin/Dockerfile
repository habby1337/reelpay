FROM node:24-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

COPY /.next/standalone .
COPY /.next/static .
COPY public .

EXPOSE 3000

CMD ["node", "server.js"]
