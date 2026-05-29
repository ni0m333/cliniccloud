FROM node:22-alpine

WORKDIR /app

# Cloud Note:
# Instalamos dependencias antes de copiar el codigo para aprovechar cache de Docker.
# En CI/CD esto reduce tiempos de build si solo cambia el codigo fuente.
COPY package*.json ./
RUN npm install --omit=dev

COPY src ./src

ENV NODE_ENV=production
EXPOSE 4000

CMD ["npm", "start"]