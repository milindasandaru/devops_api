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
 
# Basic container health check hitting root path; adjust path if needed
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD node -e "require('http').get('http://localhost:3000',r=>{if(r.statusCode>=200&&r.statusCode<500)process.exit(0);process.exit(1)}).on('error',()=>process.exit(1))"