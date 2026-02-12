# ---- Build Stage ----
FROM node:20-alpine AS builder

WORKDIR /app

# Disable proxy and set timeouts for npm inside container
RUN npm config set proxy false \
 && npm config set https-proxy false \
 && npm config set fetch-timeout 300000 \
 && npm config set fetch-retry-mintimeout 20000 \
 && npm config set fetch-retry-maxtimeout 120000

# Copy package files (lockfile first for better layer caching)
COPY package.json package-lock.json ./

# Install dependencies using lockfile (fast & deterministic)
RUN npm ci --legacy-peer-deps

# Copy source
COPY . .

# Build the app
RUN npm run build

# ---- Production Stage ----
FROM node:20-alpine AS runner

WORKDIR /app

# Copy built output
COPY --from=builder /app/.output ./output

# Set environment
ENV HOST=0.0.0.0
ENV PORT=3000
ENV NODE_ENV=production

EXPOSE 3000

CMD ["node", "output/server/index.mjs"]
