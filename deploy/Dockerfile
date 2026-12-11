# Dockerfile

# Stage 1: Generate pre-rendered SEO app entry pages and AI/agent corpus
# without bloating the Android APK in app/src/main/assets/
FROM node:22-alpine AS seo-builder

WORKDIR /build

COPY package.json ./
COPY app/src/main/assets ./app/src/main/assets
COPY public/media ./public/media
COPY scripts/generate_seo_and_ai_artifacts.js ./scripts/generate_seo_and_ai_artifacts.js

RUN node scripts/generate_seo_and_ai_artifacts.js --out dist-web --base-url https://mountofmercy.app

# Stage 2: Lightweight Nginx runtime serving both the interactive app and SEO/AI artifacts
FROM nginx:1.25-alpine

WORKDIR /usr/share/nginx/html

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=seo-builder /build/dist-web/ .

# Inform Docker that the container will listen on port 8080 at runtime (Cloud Run default).
EXPOSE 8080