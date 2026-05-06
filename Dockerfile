# Étape 1 : Build Angular
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm install --legacy-peer-deps

# Installer les peer deps manquantes de ngx-intl-tel-input
RUN npm install google-libphonenumber ngx-bootstrap@12.0.0 --legacy-peer-deps

COPY . .

RUN npm run build --prod

# Étape 2 : Servir avec Nginx
FROM nginx:alpine

# Copier la config nginx custom
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copier le build Angular (outputPath = www)
COPY --from=build /app/www /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]