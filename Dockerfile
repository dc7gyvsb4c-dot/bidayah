FROM oven/bun:1-alpine
WORKDIR /app
COPY server.ts package.json ./
COPY public ./public
ENV DATA_DIR=/data
EXPOSE 3000
CMD ["bun", "run", "server.ts"]
