# NMS-EOC web app: Vite build served by nginx, which also proxies /api and /socket.io
# to the api container. Built by GitHub Actions, pulled by the server.
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Same-origin API so one image works on any domain. Keys come from GitHub repo Variables.
ARG VITE_API_BASE_URL=/api
ARG VITE_GOOGLE_MAPS_KEY=
ARG VITE_GOOGLE_CLIENT_ID=
ARG VITE_FIREBASE_VAPID_KEY=
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_GOOGLE_MAPS_KEY=$VITE_GOOGLE_MAPS_KEY \
    VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID \
    VITE_FIREBASE_VAPID_KEY=$VITE_FIREBASE_VAPID_KEY
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
