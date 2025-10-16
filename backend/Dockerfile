# Backend Dockerfile (for local dev)
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Prisma generate (if you use Prisma)
RUN npx prisma generate || echo "No Prisma found"

EXPOSE 5000

CMD ["node", "index.js"]
