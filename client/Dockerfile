# Build stage
FROM node:20-alpine AS build

ENV NPM_CONFIG_UPDATE_NOTIFIER=false
ENV NPM_CONFIG_FUND=false

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . ./
RUN npm run build

# Serve stage
FROM caddy:2-alpine

WORKDIR /app

COPY --from=build /app/dist ./dist
COPY Caddyfile ./

RUN caddy fmt Caddyfile --overwrite

CMD ["caddy", "run", "--config", "Caddyfile", "--adapter", "caddyfile"]
