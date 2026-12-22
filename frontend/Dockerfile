# Multi-stage build for React + Vite frontend

FROM node:20-alpine AS builder
WORKDIR /app

# Make sure we always use the public registry and no cached tokens
ENV NPM_CONFIG_REGISTRY=https://registry.npmjs.org/ \
    NPM_CONFIG_STRICT_SSL=false \
    NPM_CONFIG_ALWAYS_AUTH=false \
    NPM_TOKEN=""

RUN npm config delete "//registry.npmjs.org/:_authToken" || true && \
    npm config delete "//registry.npmjs.org/:_auth" || true && \
    npm config delete "_authToken" || true && \
    npm config delete "_auth" || true

COPY package.json ./

RUN npm install --legacy-peer-deps --prefer-online --no-audit || \
    (npm cache clean --force && npm install --legacy-peer-deps --prefer-online --no-audit)

COPY . .
RUN npm run build

# Stage 2: Serve with nginx
FROM nginx:alpine

# Copy custom nginx configuration with streaming support
RUN cat > /etc/nginx/conf.d/default.conf <<'EOF'
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json application/javascript;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Proxy all API calls to backend with streaming support
    location /api/ {
        proxy_pass http://backend:8000/;
        proxy_http_version 1.1;
        
        # Essential for streaming/SSE
        proxy_set_header Connection '';
        proxy_buffering off;
        proxy_cache off;
        chunked_transfer_encoding on;
        
        # Standard headers
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeouts for long-running requests
        proxy_connect_timeout 300s;
        proxy_send_timeout 300s;
        proxy_read_timeout 300s;
    }

    # Direct proxy for non-API endpoints (uploads, static, etc.)
    location ~ ^/(uploads|static|docs|openapi.json)/ {
        proxy_pass http://backend:8000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        
        # Timeouts
        proxy_connect_timeout 300s;
        proxy_send_timeout 300s;
        proxy_read_timeout 300s;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot|webp)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    # Handle SPA routing - must be last
    location / {
        try_files $uri $uri/ /index.html;
    }
}
EOF

# Copy built files from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
