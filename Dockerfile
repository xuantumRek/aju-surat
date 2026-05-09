# ====================================
# Stage 1: Build Frontend
# ====================================
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend

# Copy package files first untuk leverage Docker cache
COPY frontend/package*.json ./

# Install all deps including devDeps (butuh untuk build)
RUN npm ci

# Copy source code
COPY frontend/ ./

# Set production API URL (akan di-override oleh ALB nanti)
# Note: Vite env vars di-bake saat build, bukan runtime
ENV VITE_API_URL=/api

# Build React jadi static files
RUN npm run build

# ====================================
# Stage 2: Backend Production
# ====================================
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY backend/package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy backend source code
COPY backend/ ./

# Copy frontend build dari Stage 1 ke folder public/
COPY --from=frontend-builder /app/frontend/dist ./public

# Set environment
ENV NODE_ENV=production
ENV PORT=3000

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1))"

# Run app
CMD ["node", "src/server.js"]