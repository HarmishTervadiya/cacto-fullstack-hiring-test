FROM oven/bun:1 AS client-build
WORKDIR /app/client
COPY client/package.json client/bun.lock ./
RUN bun install
COPY client/ ./
RUN bun run build

FROM oven/bun:1 AS server-build
WORKDIR /app/server
COPY server/package.json server/bun.lock ./
RUN bun install
COPY server/ ./
RUN bunx prisma generate

FROM oven/bun:1 AS production
WORKDIR /app
COPY --from=server-build /app/server ./server
COPY --from=client-build /app/client/dist ./client/dist
WORKDIR /app/server
EXPOSE 3001
CMD ["sh", "-c", "bunx prisma migrate deploy && bun src/index.ts"]
