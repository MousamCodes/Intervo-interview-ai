# Stage 1: install all dependencies and build the app
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# NEXT_PUBLIC_ values are baked into the browser code at build time.
ARG NEXT_PUBLIC_VAPI_WEB_TOKEN
ARG NEXT_PUBLIC_VAPI_AGENT_ID
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Stage 2: a smaller image with only what is needed to run
FROM node:22-slim AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/next.config.ts ./
# Do not run the server as root.
USER node
EXPOSE 3000
CMD ["npm", "start"]
