FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5173
# --host : rend le serveur Vite accessible depuis l'extérieur du conteneur
CMD ["npm", "run", "dev", "--", "--host"]
