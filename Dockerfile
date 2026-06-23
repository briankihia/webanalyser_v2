FROM louislam/uptime-kuma:base2 AS build
USER node
WORKDIR /app

ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=1
COPY --chown=node:node .npmrc* package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
RUN node extra/download-dist.js
RUN mkdir ./data

FROM louislam/uptime-kuma:base2 AS release
WORKDIR /app
ENV UPTIME_KUMA_IS_CONTAINER=1
COPY --chown=node:node --from=build /app /app
EXPOSE 3001
ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["node", "server/server.js"]
