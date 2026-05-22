FROM oven/bun:1.1-alpine AS base
WORKDIR /app

# Install git for worktree management
RUN apk add --no-cache git

# Install dependencies
COPY package.json bun.lockb* ./
RUN bun install --frozen-lockfile --production

# Copy source
COPY src/ ./src/

# Run
EXPOSE 4242
CMD ["bun", "run", "src/index.ts"]
