FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
ENV NODE_ENV=production
RUN npm install

COPY . .

CMD ["npm", "start"]

# Metadata
LABEL maintainer="maintainer@example.com"

# Expose a default port (adjust if your app listens on a different port)
EXPOSE 3000