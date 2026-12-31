# Multi-stage build for production
FROM oven/bun:1-alpine AS builder

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl

WORKDIR /app

# Copy package files
COPY package.json ./
COPY prisma ./prisma/

# Install ALL dependencies (including devDependencies needed for build)
RUN bun install

# Copy source code
COPY . .

# Generate Prisma client and build
RUN bunx prisma generate
RUN bun run build

# Production stage
FROM oven/bun:1-alpine AS production

# Install OpenSSL for runtime
RUN apk add --no-cache openssl

# Create non-root user
RUN addgroup -g 1001 -S bunjs
RUN adduser -S nestjs -u 1001

WORKDIR /app

# Copy built application
COPY --from=builder --chown=nestjs:bunjs /app/dist ./dist
COPY --from=builder --chown=nestjs:bunjs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:bunjs /app/package.json ./
COPY --from=builder --chown=nestjs:bunjs /app/prisma ./prisma

# Copy source files needed by AdminJS at runtime
COPY --from=builder --chown=nestjs:bunjs /app/src ./src

# Create .adminjs directory with proper permissions
RUN mkdir -p .adminjs && chown -R nestjs:bunjs .adminjs

USER nestjs

EXPOSE 5050

# Run migrations and start the app
CMD ["sh", "-c", "bunx prisma migrate deploy && bun run start:prod"]
