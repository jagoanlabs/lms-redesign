# DOCKERFILE YANG MENGGUNAKAN EXTERNAL nginx.conf
FROM node:18-bullseye-slim as builder

WORKDIR /app

# Install build dependencies
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Build arguments
ARG VITE_BACKEND_URL
ARG NODE_ENV=production

# Set environment variables
ENV VITE_BACKEND_URL=${VITE_BACKEND_URL}
ENV NODE_ENV=${NODE_ENV}

# Debug environment
RUN echo "Building with VITE_BACKEND_URL: ${VITE_BACKEND_URL}"

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm cache clean --force
RUN rm -rf node_modules package-lock.json
RUN npm install --production=false

# Copy source code
COPY . .

# Build application
RUN npm run build

# Verify build output
RUN ls -la dist/

# Production stage
FROM nginx:alpine

# Copy built application
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom nginx configuration dari project
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Verify nginx config syntax
RUN nginx -t

EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:80/ || exit 1

CMD ["nginx", "-g", "daemon off;"]