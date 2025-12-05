# Dockerfile for devops_api (Node.js + Neon)
FROM node:18-slim

# Set working directory
WORKDIR /usr/src/app

# Install dependencies
COPY package*.json ./
RUN npm ci --omit=dev

# Copy source code
COPY . .

# Expose port (default Express port)
EXPOSE 3000

# Use .env.production by default, can override with ENV
ENV NODE_ENV=production

# Start the app
CMD ["npm", "start"]
