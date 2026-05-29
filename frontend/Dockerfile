FROM node:22-alpine

WORKDIR /app

# Cloud Note:
# En desarrollo servimos Vite dentro de Docker. En cloud productiva, el build
# estatico de React podria publicarse en S3 + CloudFront o Azure Static Web Apps.
COPY package*.json ./
RUN npm install

COPY index.html ./index.html
COPY vite.config.js ./vite.config.js
COPY tailwind.config.js ./tailwind.config.js
COPY postcss.config.js ./postcss.config.js
COPY src ./src

EXPOSE 5173

CMD ["npm", "run", "dev"]