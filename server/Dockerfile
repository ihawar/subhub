# Build Stage
FROM node:20 AS build

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install all dependencies (including development)
RUN npm ci

# Copy source code and build TypeScript
COPY . .
RUN npm run build

# Prune development dependencies to keep node_modules minimal
RUN npm prune --omit=dev

# Production Stage
FROM node:20-slim

WORKDIR /app

# Copy compiled JS and pruned production node_modules from build stage
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json

# Create folder for SQLite database file persistence
RUN mkdir -p /app/data

# Environment variables defaults
ENV PORT=5000
ENV NODE_ENV=production
ENV DATABASE_URL=/app/data/database.sqlite

EXPOSE 5000

CMD ["node", "dist/index.js"]
